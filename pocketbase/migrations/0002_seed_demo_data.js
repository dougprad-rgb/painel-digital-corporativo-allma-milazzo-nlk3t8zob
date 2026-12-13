migrate(
  (app) => {
    // 1. Seed Usuário Admin
    const users = app.findCollectionByNameOrId('_pb_users_auth_')
    try {
      app.findAuthRecordByEmail('_pb_users_auth_', 'contato@dealsys.com.br')
    } catch (_) {
      const adminRecord = new Record(users)
      adminRecord.setEmail('contato@dealsys.com.br')
      adminRecord.setPassword('Skip@Pass')
      adminRecord.setVerified(true)
      adminRecord.set('name', 'Administrador Allma Milazzo')
      app.save(adminRecord)
    }

    // 2. Seed Configurações Gerais
    const configsCol = app.findCollectionByNameOrId('configuracoes')
    try {
      app.findFirstRecordByData('configuracoes', 'chave', 'padrao')
    } catch (_) {
      const cfg = new Record(configsCol)
      cfg.set('chave', 'padrao')
      cfg.set('nome_empresa', 'Grupo Allma Milazzo')
      cfg.set('unidade', 'Refeitório Central')
      cfg.set('cor_primaria', '#0F2744') // azul escuro institucional
      cfg.set('cor_secundaria', '#0284C7') // azul claro para destaques
      cfg.set('cor_destaque', '#F97316') // laranja para avisos
      cfg.set('cor_fundo', '#0B192C') // fundo escuro premium TV
      cfg.set(
        'mensagem_institucional',
        'Bem-vindo ao Grupo Allma Milazzo — Excelência automotiva e respeito às pessoas.',
      )
      cfg.set(
        'mensagem_rodape',
        'Comunicação Interna Allma Milazzo • Conectando nossos colaboradores todos os dias',
      )
      cfg.set('logotipo_url', '')
      app.save(cfg)
    }

    // Data helpers para o mês corrente
    const today = new Date()
    const year = today.getFullYear()
    const month = String(today.getMonth() + 1).padStart(2, '0')
    const padDay = (d) => String(d).padStart(2, '0')

    // 3. Seed Notícias de Demonstração
    const noticiasCol = app.findCollectionByNameOrId('noticias')
    const noticiasExemplo = [
      {
        titulo: '[EXEMPLO] Recorde de Entregas e Vendas no Último Trimestre',
        descricao:
          'O Grupo Allma Milazzo superou as metas de vendas e pós-vendas com índice de satisfação do cliente acima de 98%. Parabéns a todas as equipes de concessionárias pelo empenho!',
        data_publicacao: `${year}-${month}-01`,
        validade: `${year + 1}-12-31`,
        status: 'ativo',
        destaque: true,
        imagem_url: 'https://img.usecurling.com/p/800/450?q=dealership&color=blue',
      },
      {
        titulo: '[EXEMPLO] Programa Oficina Nota 10: Novos Treinamentos Técnicos',
        descricao:
          'Iniciamos hoje o ciclo de capacitação em veículos híbridos e elétricos para técnicos das marcas do grupo. Inscrições abertas no RH.',
        data_publicacao: `${year}-${month}-05`,
        validade: `${year + 1}-12-31`,
        status: 'ativo',
        destaque: false,
        imagem_url: 'https://img.usecurling.com/p/800/450?q=mechanic&color=cyan',
      },
      {
        titulo: '[EXEMPLO] Melhorias e Novo Cardápio no Refeitório Central',
        descricao:
          'A partir da próxima segunda-feira contaremos com opções leves e sobremesas especiais no horário de almoço. Bom apetite a todos!',
        data_publicacao: `${year}-${month}-10`,
        validade: `${year + 1}-12-31`,
        status: 'ativo',
        destaque: false,
        imagem_url: 'https://img.usecurling.com/p/800/450?q=cafeteria&color=orange',
      },
    ]

    for (const n of noticiasExemplo) {
      try {
        const rec = new Record(noticiasCol)
        rec.set('titulo', n.titulo)
        rec.set('descricao', n.descricao)
        rec.set('data_publicacao', n.data_publicacao)
        rec.set('validade', n.validade)
        rec.set('status', n.status)
        rec.set('destaque', n.destaque)
        rec.set('imagem_url', n.imagem_url)
        app.save(rec)
      } catch (_) {}
    }

    // 4. Seed Aniversariantes do Mês Atual (garante exibição na TV)
    const anivCol = app.findCollectionByNameOrId('aniversariantes')
    const aniversariantesExemplo = [
      {
        nome: 'Mariana Silveira (Exemplo)',
        setor: 'Atendimento & Recepção',
        nascimento: `1992-${month}-${padDay(2)}`,
        autoriza_divulgacao: true,
        status: 'ativo',
        foto_url: 'https://img.usecurling.com/ppl/medium?gender=female&seed=12',
      },
      {
        nome: 'Carlos Eduardo Santos (Exemplo)',
        setor: 'Oficina Mecânica',
        nascimento: `1988-${month}-${padDay(8)}`,
        autoriza_divulgacao: true,
        status: 'ativo',
        foto_url: 'https://img.usecurling.com/ppl/medium?gender=male&seed=44',
      },
      {
        nome: 'Beatriz Almeida Rocha (Exemplo)',
        setor: 'Vendas Seminovos',
        nascimento: `1995-${month}-${padDay(14)}`,
        autoriza_divulgacao: true,
        status: 'ativo',
        foto_url: 'https://img.usecurling.com/ppl/medium?gender=female&seed=77',
      },
      {
        nome: 'Rodrigo Guimarães (Exemplo)',
        setor: 'Peças & Acessórios',
        nascimento: `1990-${month}-${padDay(20)}`,
        autoriza_divulgacao: true,
        status: 'ativo',
        foto_url: 'https://img.usecurling.com/ppl/medium?gender=male&seed=88',
      },
      {
        nome: 'Fernanda Nogueira (Exemplo)',
        setor: 'Financeiro & Controladoria',
        nascimento: `1993-${month}-${padDay(26)}`,
        autoriza_divulgacao: true,
        status: 'ativo',
        foto_url: 'https://img.usecurling.com/ppl/medium?gender=female&seed=99',
      },
      {
        nome: 'Lucas Martins (Não autorizado - Teste)',
        setor: 'Logística',
        nascimento: `1997-${month}-${padDay(18)}`,
        autoriza_divulgacao: false, // não deve aparecer na TV
        status: 'ativo',
        foto_url: 'https://img.usecurling.com/ppl/medium?gender=male&seed=15',
      },
    ]

    for (const a of aniversariantesExemplo) {
      try {
        const rec = new Record(anivCol)
        rec.set('nome', a.nome)
        rec.set('setor', a.setor)
        rec.set('nascimento', a.nascimento)
        rec.set('autoriza_divulgacao', a.autoriza_divulgacao)
        rec.set('status', a.status)
        rec.set('foto_url', a.foto_url)
        app.save(rec)
      } catch (_) {}
    }

    // 5. Seed Comunicados
    const comCol = app.findCollectionByNameOrId('comunicados')
    const comunicadosExemplo = [
      {
        titulo: '[URGENTE] Manutenção Preventiva no Gerador Elétrico',
        mensagem:
          'Neste sábado das 07h às 11h haverá interrupção programada para teste do gerador. Setores administrativos devem salvar seus arquivos.',
        prioridade: 'urgente',
        publicacao: `${year}-${month}-02`,
        validade: `${year + 1}-12-31`,
        status: 'ativo',
      },
      {
        titulo: '[IMPORTANTE] Vacinação Contra Gripe no Ambulatório',
        mensagem:
          'Campanha de imunização aberta a todos os colaboradores nos dias 15 e 16 no ambulatório da concessionária sede. Traga a carteira de vacinação.',
        prioridade: 'importante',
        publicacao: `${year}-${month}-04`,
        validade: `${year + 1}-12-31`,
        status: 'ativo',
      },
      {
        titulo: '[INFORMATIVO] Horário de Funcionamento no Feriado Próximo',
        mensagem:
          'As lojas e serviços de pós-venda operarão em regime de plantão no feriado municipal. Consulte a escala junto ao seu gestor direto.',
        prioridade: 'normal',
        publicacao: `${year}-${month}-08`,
        validade: `${year + 1}-12-31`,
        status: 'ativo',
      },
    ]

    for (const c of comunicadosExemplo) {
      try {
        const rec = new Record(comCol)
        rec.set('titulo', c.titulo)
        rec.set('mensagem', c.mensagem)
        rec.set('prioridade', c.prioridade)
        rec.set('publicacao', c.publicacao)
        rec.set('validade', c.validade)
        rec.set('status', c.status)
        app.save(rec)
      } catch (_) {}
    }

    // 6. Seed Campanhas
    const campCol = app.findCollectionByNameOrId('campanhas')
    const campanhasExemplo = [
      {
        tipo: 'segurança',
        titulo: '[CAMPANHA] Segurança em Primeiro Lugar: Use Todos os EPIs',
        descricao:
          'Óculos de proteção, protetor auricular e botina com biqueira salvam vidas e previnem acidentes na oficina e pátio.',
        imagem_url: 'https://img.usecurling.com/p/800/450?q=safety&color=green',
        data_inicio: `${year}-${month}-01`,
        data_fim: `${year + 1}-12-31`,
        status: 'ativo',
      },
      {
        tipo: 'saúde',
        titulo: '[CAMPANHA] Qualidade de Vida & Hidratação Constante',
        descricao:
          'Beba pelo menos 2 litros de água ao dia. Pontos de hidratação estão disponíveis em todas as oficinas e salas de descanso.',
        imagem_url: 'https://img.usecurling.com/p/800/450?q=health&color=blue',
        data_inicio: `${year}-${month}-01`,
        data_fim: `${year + 1}-12-31`,
        status: 'ativo',
      },
      {
        tipo: 'motivacional',
        titulo: '[CAMPANHA] Juntos Somos Mais Fortes • Grupo Allma Milazzo',
        descricao:
          'Cada cliente satisfeito começa com o cuidado e a dedicação de quem faz a roda girar nos bastidores.',
        imagem_url: 'https://img.usecurling.com/p/800/450?q=teamwork&color=orange',
        data_inicio: `${year}-${month}-01`,
        data_fim: `${year + 1}-12-31`,
        status: 'ativo',
      },
    ]

    for (const cp of campanhasExemplo) {
      try {
        const rec = new Record(campCol)
        rec.set('tipo', cp.tipo)
        rec.set('titulo', cp.titulo)
        rec.set('descricao', cp.descricao)
        rec.set('imagem_url', cp.imagem_url)
        rec.set('data_inicio', cp.data_inicio)
        rec.set('data_fim', cp.data_fim)
        rec.set('status', cp.status)
        app.save(rec)
      } catch (_) {}
    }

    // 7. Seed Log Inicial de Auditoria
    const logsCol = app.findCollectionByNameOrId('auditoria_logs')
    try {
      const lrec = new Record(logsCol)
      lrec.set('acao', 'SISTEMA_INICIALIZADO')
      lrec.set('entidade', 'sistema')
      lrec.set('registro_id', 'init')
      lrec.set('usuario_email', 'contato@dealsys.com.br')
      lrec.set(
        'detalhes',
        'Sistema de Painel Digital Allma Milazzo configurado com dados demonstrativos.',
      )
      app.save(lrec)
    } catch (_) {}
  },
  (app) => {
    // down: nothing destructive
  },
)
