migrate(
  (app) => {
    // Cenário de teste: 24 aniversariantes do mês corrente para validar o mural da TV
    // com mais de 20 pessoas. Todos os nomes terminam com "(Teste)" para serem
    // identificados e removidos depois. Idempotente: não recria se já existirem.
    const anivCol = app.findCollectionByNameOrId('aniversariantes')

    const existentes = app.findRecordsByFilter('aniversariantes', "nome ~ '(Teste)'", '', 1, 0)
    if (existentes.length > 0) {
      return
    }

    const today = new Date()
    const month = String(today.getMonth() + 1).padStart(2, '0')
    const padDay = (d) => String(d).padStart(2, '0')

    const nomes = [
      'Ana',
      'Bruno',
      'Clara',
      'Diego',
      'Elisa',
      'Fábio',
      'Gabriela',
      'Hugo',
      'Isabela',
      'João',
      'Karen',
      'Leandro',
      'Marta',
      'Nicolas',
      'Olívia',
      'Paulo',
      'Quésia',
      'Rafael',
      'Sofia',
      'Tiago',
      'Úrsula',
      'Vitor',
      'Wagner',
      'Yara',
    ]
    const setores = [
      'Vendas Novos',
      'Oficina Mecânica',
      'Pós-Venda',
      'Financeiro',
      'Recursos Humanos',
      'Logística',
      'Peças & Acessórios',
      'Atendimento',
    ]

    for (let i = 0; i < nomes.length; i++) {
      // Dias distribuídos de 1 a 28 (sempre válidos em qualquer mês)
      const dia = 1 + Math.floor((i * 27) / (nomes.length - 1))
      const ano = 1965 + ((i * 7) % 30)
      const genero = i % 2 === 0 ? 'female' : 'male'

      const rec = new Record(anivCol)
      rec.set('nome', `${nomes[i]} (Teste)`)
      rec.set('setor', setores[i % setores.length])
      rec.set('nascimento', `${ano}-${month}-${padDay(dia)}`)
      rec.set('autoriza_divulgacao', true)
      rec.set('status', 'ativo')
      rec.set('foto_url', `https://img.usecurling.com/ppl/medium?gender=${genero}&seed=${200 + i}`)
      app.save(rec)
    }
  },
  (app) => {
    // Reverte apenas o próprio cenário de teste
    const registros = app.findRecordsByFilter('aniversariantes', "nome ~ '(Teste)'", '', 100, 0)
    for (const rec of registros) {
      app.delete(rec)
    }
  },
)
