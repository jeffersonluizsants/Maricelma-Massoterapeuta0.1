INSERT INTO servicos (nome, descricao, duracao_minutos, valor, possui_plano)
SELECT 'Massagem Relaxante', 'Reduzir cansaço, eliminar toxinas, melhorar circulação', 50, 90.00, true
WHERE NOT EXISTS (SELECT 1 FROM servicos WHERE nome = 'Massagem Relaxante');

INSERT INTO servicos (nome, descricao, duracao_minutos, valor, possui_plano)
SELECT 'Massagem Modeladora', 'Redução de medidas, rompimento de células de gordura, melhora da oxigenação', 60, 90.00, true
WHERE NOT EXISTS (SELECT 1 FROM servicos WHERE nome = 'Massagem Modeladora');

INSERT INTO servicos (nome, descricao, duracao_minutos, valor, possui_plano)
SELECT 'Drenagem Linfática Manual', 'Eliminação de líquidos e toxinas, tratamento de celulite e inchaço', 60, 90.00, false
WHERE NOT EXISTS (SELECT 1 FROM servicos WHERE nome = 'Drenagem Linfática Manual');

INSERT INTO servicos (nome, descricao, duracao_minutos, valor, possui_plano)
SELECT 'Ventosa Terapia', 'Alívio de dores, melhora da circulação e recuperação muscular em membros inferiores', 40, 70.00, false
WHERE NOT EXISTS (SELECT 1 FROM servicos WHERE nome = 'Ventosa Terapia');

INSERT INTO servicos (nome, descricao, duracao_minutos, valor, possui_plano)
SELECT 'Massagem Terapêutica', 'Tratamento localizado, alívio de dores musculares e posturais', 40, 80.00, false
WHERE NOT EXISTS (SELECT 1 FROM servicos WHERE nome = 'Massagem Terapêutica');

INSERT INTO servicos (nome, descricao, duracao_minutos, valor, possui_plano)
SELECT 'Quick Massagem', 'Massagem rápida em cadeira para empresas ou eventos', 30, 40.00, false
WHERE NOT EXISTS (SELECT 1 FROM servicos WHERE nome = 'Quick Massagem');

INSERT INTO servicos (nome, descricao, duracao_minutos, valor, possui_plano)
SELECT 'Plástica dos Pés', 'Esfoliação, hidratação e remoção de calosidade', 40, 50.00, false
WHERE NOT EXISTS (SELECT 1 FROM servicos WHERE nome = 'Plástica dos Pés');

INSERT INTO servicos (nome, descricao, duracao_minutos, valor, possui_plano)
SELECT 'Escalda-Pés', 'Imersão dos pés em água morna para relaxamento e alívio de dores', 30, 50.00, false
WHERE NOT EXISTS (SELECT 1 FROM servicos WHERE nome = 'Escalda-Pés');

INSERT INTO servicos (nome, descricao, duracao_minutos, valor, possui_plano)
SELECT 'Reflexologia Podal', 'Massagem em pés e pernas com estímulo de pontos reflexos', 40, 50.00, false
WHERE NOT EXISTS (SELECT 1 FROM servicos WHERE nome = 'Reflexologia Podal');

INSERT INTO horarios_funcionamento (dia_semana, hora_abertura, hora_fechamento, ativo)
SELECT 'MONDAY', '08:00:00', '18:00:00', true
WHERE NOT EXISTS (SELECT 1 FROM horarios_funcionamento WHERE dia_semana = 'MONDAY');

INSERT INTO horarios_funcionamento (dia_semana, hora_abertura, hora_fechamento, ativo)
SELECT 'TUESDAY', '08:00:00', '18:00:00', true
WHERE NOT EXISTS (SELECT 1 FROM horarios_funcionamento WHERE dia_semana = 'TUESDAY');

INSERT INTO horarios_funcionamento (dia_semana, hora_abertura, hora_fechamento, ativo)
SELECT 'WEDNESDAY', '08:00:00', '18:00:00', true
WHERE NOT EXISTS (SELECT 1 FROM horarios_funcionamento WHERE dia_semana = 'WEDNESDAY');

INSERT INTO horarios_funcionamento (dia_semana, hora_abertura, hora_fechamento, ativo)
SELECT 'THURSDAY', '08:00:00', '18:00:00', true
WHERE NOT EXISTS (SELECT 1 FROM horarios_funcionamento WHERE dia_semana = 'THURSDAY');

INSERT INTO horarios_funcionamento (dia_semana, hora_abertura, hora_fechamento, ativo)
SELECT 'FRIDAY', '08:00:00', '18:00:00', true
WHERE NOT EXISTS (SELECT 1 FROM horarios_funcionamento WHERE dia_semana = 'FRIDAY');

INSERT INTO horarios_funcionamento (dia_semana, hora_abertura, hora_fechamento, ativo)
SELECT 'SATURDAY', '08:00:00', '12:00:00', true
WHERE NOT EXISTS (SELECT 1 FROM horarios_funcionamento WHERE dia_semana = 'SATURDAY');

INSERT INTO horarios_funcionamento (dia_semana, hora_abertura, hora_fechamento, ativo)
SELECT 'SUNDAY', '08:00:00', '12:00:00', false
WHERE NOT EXISTS (SELECT 1 FROM horarios_funcionamento WHERE dia_semana = 'SUNDAY');
