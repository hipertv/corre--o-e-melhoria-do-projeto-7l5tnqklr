migrate(
  (app) => {
    const channelsCol = app.findCollectionByNameOrId('channels')
    const programsCol = app.findCollectionByNameOrId('programs')

    // Add more channels if needed (12 total channels to test grid, all with valid streams)
    const moreChannels = [
      {
        name: 'Hiper Filmes Cult',
        slug: 'hiper-filmes-cult',
        number: 108,
        categorySlug: 'filmes-series',
        stream_url: 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8',
        backup_url: 'https://cph-p2p-msl.akamaized.net/hls/live/200034/test/master.m3u8',
        logo: 'https://img.usecurling.com/i?q=film&color=multicolor',
        description:
          'O melhor do cinema independente, obras premiadas e clássicos restaurados em alta definição.',
        is_live: true,
        is_featured: false,
        resolution: 'FullHD',
        current_program: 'Festival de Cinema Europeu',
      },
      {
        name: 'Hiper Velocidade GP',
        slug: 'hiper-velocidade-gp',
        number: 109,
        categorySlug: 'esportes',
        stream_url: 'https://cph-p2p-msl.akamaized.net/hls/live/200034/test/master.m3u8',
        backup_url: 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8',
        logo: 'https://img.usecurling.com/i?q=speedometer&color=orange',
        description: 'Cobertura total dos esportes a motor: Fórmula, Endurance, Motores e Turismo.',
        is_live: true,
        is_featured: false,
        resolution: '4K',
        current_program: 'Treinos Livres GP Brasil',
      },
      {
        name: 'Hiper Natureza 4K',
        slug: 'hiper-natureza-4k',
        number: 110,
        categorySlug: 'documentarios',
        stream_url: 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8',
        backup_url: 'https://cph-p2p-msl.akamaized.net/hls/live/200034/test/master.m3u8',
        logo: 'https://img.usecurling.com/i?q=tree&color=spring-green',
        description:
          'Expedições extraordinárias aos ecossistemas mais fascinantes da Terra com imagem cristalina em 4K.',
        is_live: true,
        is_featured: true,
        resolution: '4K',
        current_program: 'África Selvagem: A Grande Migração',
      },
      {
        name: 'Hiper Pop Brasil',
        slug: 'hiper-pop-brasil',
        number: 111,
        categorySlug: 'musica-cultura',
        stream_url: 'https://cph-p2p-msl.akamaized.net/hls/live/200034/test/master.m3u8',
        backup_url: 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8',
        logo: 'https://img.usecurling.com/i?q=headphones&color=pink',
        description:
          'Pop nacional, MPB e hits internacionais tocando sem parar com clipes remasterizados.',
        is_live: true,
        is_featured: false,
        resolution: 'HD',
        current_program: 'Top Hits WebStream 2026',
      },
      {
        name: 'Hiper 24 Horas Info',
        slug: 'hiper-24h-info',
        number: 112,
        categorySlug: 'noticias-variedades',
        stream_url: 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8',
        backup_url: 'https://cph-p2p-msl.akamaized.net/hls/live/200034/test/master.m3u8',
        logo: 'https://img.usecurling.com/i?q=newspaper&color=azure',
        description:
          'Plantão contínuo com notícias do mercado financeiro, política e cobertura global.',
        is_live: true,
        is_featured: false,
        resolution: 'FullHD',
        current_program: 'Giro Global da Noite',
      },
      {
        name: 'Hiper Séries Prime',
        slug: 'hiper-series-prime',
        number: 113,
        categorySlug: 'filmes-series',
        stream_url: 'https://cph-p2p-msl.akamaized.net/hls/live/200034/test/master.m3u8',
        backup_url: 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8',
        logo: 'https://img.usecurling.com/i?q=monitor&color=violet',
        description: 'Maratonas das séries mais premiadas e aclamadas de suspense, ficção e drama.',
        is_live: true,
        is_featured: false,
        resolution: 'FullHD',
        current_program: 'Maratona: Crônicas do Futuro (T2:E5)',
      },
    ]

    for (const c of moreChannels) {
      try {
        app.findFirstRecordByData('channels', 'slug', c.slug)
        continue
      } catch (_) {}

      try {
        const cat = app.findFirstRecordByData('categories', 'slug', c.categorySlug)
        const record = new Record(channelsCol)
        record.set('name', c.name)
        record.set('slug', c.slug)
        record.set('number', c.number)
        record.set('category_id', cat.id)
        record.set('stream_url', c.stream_url)
        record.set('backup_url', c.backup_url)
        record.set('logo', c.logo)
        record.set('description', c.description)
        record.set('is_live', c.is_live)
        record.set('is_featured', c.is_featured)
        record.set('resolution', c.resolution)
        record.set('current_program', c.current_program)
        app.save(record)
      } catch (e) {
        console.log('Error inserting channel: ' + c.slug + ': ' + e)
      }
    }

    // Seed programs for all channels so EPG is rich
    const allChannels = app.findRecordsByFilter('channels', "id != ''", 'number', 20, 0)
    const sampleSchedules = [
      {
        start_time: '06:00',
        end_time: '08:30',
        title: 'Primeira Edição Ao Vivo',
        desc: 'Abertura do dia e destaques matinais.',
        rating: 'Livre',
        genre: 'Notícias',
      },
      {
        start_time: '08:30',
        end_time: '11:30',
        title: 'Mosaico Cultural & Séries',
        desc: 'Revistas temáticas, entrevistas e produções autorais.',
        rating: '10+',
        genre: 'Variedades',
      },
      {
        start_time: '11:30',
        end_time: '14:00',
        title: 'Edição Central das 12h',
        desc: 'Principais manchetes e transmissão ao vivo dos acontecimentos.',
        rating: '12+',
        genre: 'Jornalismo',
      },
      {
        start_time: '14:00',
        end_time: '17:30',
        title: 'Show da Tarde WebStream',
        desc: 'Entretenimento, esportes, debates e música ao vivo.',
        rating: 'Livre',
        genre: 'Variedades',
      },
      {
        start_time: '17:30',
        end_time: '20:30',
        title: 'Especial Prime Time',
        desc: 'O grande momento da grade com conteúdos premium e exclusivos.',
        rating: '12+',
        genre: 'Prime Time',
      },
      {
        start_time: '20:30',
        end_time: '23:00',
        title: 'Super Sessão da Noite',
        desc: 'Os maiores destaques de filmes, jogos ou programas especiais.',
        rating: '14+',
        genre: 'Especial',
      },
      {
        start_time: '23:00',
        end_time: '06:00',
        title: 'Madrugada WebStream',
        desc: 'Seleção contínua de conteúdos e melhores momentos da programação.',
        rating: '14+',
        genre: 'Noturno',
      },
    ]

    for (const ch of allChannels) {
      const existing = app.findRecordsByFilter(
        'programs',
        `channel_id = '${ch.id}'`,
        'start_time',
        20,
        0,
      )
      if (existing && existing.length > 0) continue

      for (const s of sampleSchedules) {
        const rec = new Record(programsCol)
        rec.set('channel_id', ch.id)
        rec.set('title', `${ch.getString('name')} - ${s.title}`)
        rec.set('description', `${s.desc} Transmissão oficial WebStream 2026.`)
        rec.set('start_time', s.start_time)
        rec.set('end_time', s.end_time)
        rec.set('rating', s.rating)
        rec.set('genre', s.genre)
        try {
          app.save(rec)
        } catch (err) {
          console.log('Error saving program for channel: ' + ch.id + ': ' + err)
        }
      }
    }
  },
  (app) => {
    // rollback logic if needed
  },
)
