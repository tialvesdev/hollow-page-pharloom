-- Respostas do primeiro acesso: se a pessoa quer evitar spoiler e até onde jogou cada jogo.
-- Tudo fica nulo até ela responder; primeiros_passos_em marca quando respondeu.
alter table usuarios add column evita_spoiler boolean;
alter table usuarios add column progresso_hk varchar(16);
alter table usuarios add column progresso_silksong varchar(16);
alter table usuarios add column primeiros_passos_em timestamp with time zone;
