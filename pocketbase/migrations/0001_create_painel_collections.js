migrate(
  (app) => {
    // 1. Coleção 'noticias'
    const noticiasCol = new Collection({
      name: 'noticias',
      type: 'base',
      listRule: '',
      viewRule: '',
      createRule: "@request.auth.id != ''",
      updateRule: "@request.auth.id != ''",
      deleteRule: "@request.auth.id != ''",
      fields: [
        { name: 'titulo', type: 'text', required: true },
        { name: 'descricao', type: 'text', required: true },
        {
          name: 'imagem',
          type: 'file',
          maxSelect: 1,
          maxSize: 10485760,
          mimeTypes: ['image/jpeg', 'image/png', 'image/webp'],
        },
        { name: 'imagem_url', type: 'url' },
        { name: 'data_publicacao', type: 'date' },
        { name: 'validade', type: 'date' },
        {
          name: 'status',
          type: 'select',
          required: true,
          values: ['ativo', 'inativo'],
          maxSelect: 1,
        },
        { name: 'destaque', type: 'bool' },
        { name: 'created', type: 'autodate', onCreate: true, onUpdate: false },
        { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true },
      ],
      indexes: ['CREATE INDEX idx_noticias_status ON noticias (status)'],
    })
    app.save(noticiasCol)

    // 2. Coleção 'aniversariantes'
    const aniversariantesCol = new Collection({
      name: 'aniversariantes',
      type: 'base',
      listRule: '',
      viewRule: '',
      createRule: "@request.auth.id != ''",
      updateRule: "@request.auth.id != ''",
      deleteRule: "@request.auth.id != ''",
      fields: [
        { name: 'nome', type: 'text', required: true },
        { name: 'setor', type: 'text', required: true },
        { name: 'nascimento', type: 'date', required: true },
        {
          name: 'foto',
          type: 'file',
          maxSelect: 1,
          maxSize: 5242880,
          mimeTypes: ['image/jpeg', 'image/png', 'image/webp'],
        },
        { name: 'foto_url', type: 'url' },
        { name: 'autoriza_divulgacao', type: 'bool' },
        {
          name: 'status',
          type: 'select',
          required: true,
          values: ['ativo', 'inativo'],
          maxSelect: 1,
        },
        { name: 'created', type: 'autodate', onCreate: true, onUpdate: false },
        { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true },
      ],
      indexes: ['CREATE INDEX idx_aniv_status ON aniversariantes (status)'],
    })
    app.save(aniversariantesCol)

    // 3. Coleção 'comunicados'
    const comunicadosCol = new Collection({
      name: 'comunicados',
      type: 'base',
      listRule: '',
      viewRule: '',
      createRule: "@request.auth.id != ''",
      updateRule: "@request.auth.id != ''",
      deleteRule: "@request.auth.id != ''",
      fields: [
        { name: 'titulo', type: 'text', required: true },
        { name: 'mensagem', type: 'text', required: true },
        {
          name: 'prioridade',
          type: 'select',
          required: true,
          values: ['normal', 'importante', 'urgente'],
          maxSelect: 1,
        },
        { name: 'publicacao', type: 'date' },
        { name: 'validade', type: 'date' },
        {
          name: 'status',
          type: 'select',
          required: true,
          values: ['ativo', 'inativo'],
          maxSelect: 1,
        },
        { name: 'created', type: 'autodate', onCreate: true, onUpdate: false },
        { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true },
      ],
      indexes: ['CREATE INDEX idx_comunicados_status ON comunicados (status)'],
    })
    app.save(comunicadosCol)

    // 4. Coleção 'campanhas'
    const campanhasCol = new Collection({
      name: 'campanhas',
      type: 'base',
      listRule: '',
      viewRule: '',
      createRule: "@request.auth.id != ''",
      updateRule: "@request.auth.id != ''",
      deleteRule: "@request.auth.id != ''",
      fields: [
        {
          name: 'tipo',
          type: 'select',
          required: true,
          values: ['segurança', 'saúde', 'comemorativa', 'motivacional'],
          maxSelect: 1,
        },
        { name: 'titulo', type: 'text', required: true },
        { name: 'descricao', type: 'text', required: true },
        {
          name: 'imagem',
          type: 'file',
          maxSelect: 1,
          maxSize: 10485760,
          mimeTypes: ['image/jpeg', 'image/png', 'image/webp'],
        },
        { name: 'imagem_url', type: 'url' },
        { name: 'data_inicio', type: 'date' },
        { name: 'data_fim', type: 'date' },
        {
          name: 'status',
          type: 'select',
          required: true,
          values: ['ativo', 'inativo'],
          maxSelect: 1,
        },
        { name: 'created', type: 'autodate', onCreate: true, onUpdate: false },
        { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true },
      ],
      indexes: ['CREATE INDEX idx_campanhas_status ON campanhas (status)'],
    })
    app.save(campanhasCol)

    // 5. Coleção 'configuracoes'
    const configsCol = new Collection({
      name: 'configuracoes',
      type: 'base',
      listRule: '',
      viewRule: '',
      createRule: "@request.auth.id != ''",
      updateRule: "@request.auth.id != ''",
      deleteRule: "@request.auth.id != ''",
      fields: [
        { name: 'chave', type: 'text', required: true },
        { name: 'cor_primaria', type: 'text' },
        { name: 'cor_secundaria', type: 'text' },
        { name: 'cor_destaque', type: 'text' },
        { name: 'cor_fundo', type: 'text' },
        { name: 'mensagem_institucional', type: 'text' },
        { name: 'mensagem_rodape', type: 'text' },
        {
          name: 'logotipo',
          type: 'file',
          maxSelect: 1,
          maxSize: 5242880,
          mimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml'],
        },
        { name: 'logotipo_url', type: 'url' },
        { name: 'nome_empresa', type: 'text' },
        { name: 'unidade', type: 'text' },
        { name: 'created', type: 'autodate', onCreate: true, onUpdate: false },
        { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true },
      ],
      indexes: ['CREATE UNIQUE INDEX idx_config_chave ON configuracoes (chave)'],
    })
    app.save(configsCol)

    // 6. Coleção 'auditoria_logs' (registro das operações administrativas)
    const logsCol = new Collection({
      name: 'auditoria_logs',
      type: 'base',
      listRule: "@request.auth.id != ''",
      viewRule: "@request.auth.id != ''",
      createRule: "@request.auth.id != ''",
      updateRule: null,
      deleteRule: null,
      fields: [
        { name: 'acao', type: 'text', required: true },
        { name: 'entidade', type: 'text', required: true },
        { name: 'registro_id', type: 'text' },
        { name: 'usuario_email', type: 'text', required: true },
        { name: 'detalhes', type: 'text' },
        { name: 'created', type: 'autodate', onCreate: true, onUpdate: false },
        { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true },
      ],
      indexes: ['CREATE INDEX idx_logs_created ON auditoria_logs (created DESC)'],
    })
    app.save(logsCol)
  },
  (app) => {
    const list = [
      'auditoria_logs',
      'configuracoes',
      'campanhas',
      'comunicados',
      'aniversariantes',
      'noticias',
    ]
    for (const name of list) {
      try {
        const col = app.findCollectionByNameOrId(name)
        app.delete(col)
      } catch (_) {}
    }
  },
)
