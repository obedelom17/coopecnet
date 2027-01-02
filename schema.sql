create table if not exists users(id serial primary key,name text not null,phone text unique not null,auth_id text unique,email text,country text not null default 'TG',network text not null,role text not null default 'member',created_at timestamptz default now());
create table if not exists tontines(id serial primary key,name text not null,code text unique not null,mode text not null check(mode in('epargne','rotative')),frequency text not null check(frequency in('weekly','monthly')),amount int not null check(amount>=100),periods int not null check(periods between 1 and 104),fee_pct numeric not null default 0 check(fee_pct between 0 and 20),start_date date not null,payout_date date not null,auto_payout boolean not null default true,owner_id int references users,created_at timestamptz default now());
create table if not exists members(tontine_id int references tontines,user_id int references users,turn serial,primary key(tontine_id,user_id));
create table if not exists contributions(id serial primary key,tontine_id int references tontines,user_id int references users,amount int not null,status text not null default 'pending',method text not null default 'mobile',ref text,created_at timestamptz default now(),paid_at timestamptz);
create table if not exists payouts(id serial primary key,tontine_id int references tontines,user_id int references users,turn int not null default 0,amount int not null,status text not null default 'pending',ref text,error text,attempt int not null default 1,created_at timestamptz default now(),unique(tontine_id,user_id,turn));
create table if not exists notifications(id serial primary key,user_id int references users,body text not null,key text unique,read boolean default false,created_at timestamptz default now());
create table if not exists audit(id serial primary key,actor int,action text,detail text,at timestamptz default now());
-- Migration vers Neon Auth
alter table users add column if not exists auth_id text unique;
alter table users add column if not exists email text;
alter table users drop column if exists pass;
alter table users drop column if exists fails;
alter table users drop column if exists locked_until;

alter table users add column if not exists photo text;
