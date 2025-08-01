// Serviço de Harmonização com Spoonacular API
class HarmonizacaoService {
  constructor() {
    this.cache = new Map();
    this.init();
  }

  init() {
    // Verificar se a API key está configurada
    if (SPOONACULAR_CONFIG.API_KEY === "SUA_CHAVE_AQUI") {
      console.warn('⚠️ Configure sua chave da Spoonacular API em config.js');
    }
  }

  async getPairing(boloQuery) {
    try {
      // Verificar cache primeiro
      if (this.cache.has(boloQuery)) {
        return this.cache.get(boloQuery);
      }

      const data = await spoonacularRequest(SPOONACULAR_CONFIG.ENDPOINTS.WINE_PAIRING, {
        food: boloQuery
      });

      // Processar dados da API
      const harmonizacao = this.processarHarmonizacao(data, boloQuery);
      
      // Salvar no cache
      this.cache.set(boloQuery, harmonizacao);
      
      return harmonizacao;
    } catch (error) {
      console.error('Erro ao buscar harmonização:', error);
      return this.getFallbackPairing(boloQuery);
    }
  }

  processarHarmonizacao(data, boloQuery) {
    const harmonizacao = {
      texto: data.pairingText || this.getDefaultPairingText(boloQuery),
      bebidas: [],
      curiosidades: [],
      nutricao: null
    };

    // Processar bebidas recomendadas
    if (data.productMatches && data.productMatches.length > 0) {
      harmonizacao.bebidas = data.productMatches.slice(0, 3).map(match => ({
        nome: match.title,
        preco: match.price,
        descricao: match.description || 'Harmonização perfeita',
        imagem: match.imageUrl,
        tipo: this.detectarTipoBebida(match.title)
      }));
    } else {
      harmonizacao.bebidas = this.getDefaultBebidas(boloQuery);
    }

    return harmonizacao;
  }

  detectarTipoBebida(nome) {
    const nomeLC = nome.toLowerCase();
    if (nomeLC.includes('wine') || nomeLC.includes('vinho')) return 'vinho';
    if (nomeLC.includes('coffee') || nomeLC.includes('café')) return 'cafe';
    if (nomeLC.includes('tea') || nomeLC.includes('chá')) return 'cha';
    if (nomeLC.includes('champagne') || nomeLC.includes('espumante')) return 'espumante';
    return 'bebida';
  }

  getDefaultPairingText(boloQuery) {
    const textos = {
      'red velvet cake': 'O Red Velvet combina perfeitamente com vinhos doces e café cremoso. Sua textura aveludada harmoniza com bebidas que complementam sua doçura natural.',
      'chocolate cake': 'O chocolate intenso pede bebidas que equilibrem sua riqueza. Vinhos tintos encorpados e café espresso realçam seus sabores complexos.',
      'strawberry cake': 'A frescura dos morangos combina com vinhos rosés e chás frutados. Bebidas leves que não mascaram a delicadeza das frutas.',
      'lemon cake': 'A acidez cítrica harmoniza com vinhos brancos secos e chás herbais. Bebidas refrescantes que complementam a vivacidade do limão.',
      'cheesecake': 'A cremosidade do cheesecake pede vinhos doces ou espumantes. Bebidas que limpam o paladar entre as garfadas.',
      'tiramisu': 'O clássico italiano combina naturalmente com café e licores. Bebidas que realçam seus sabores tradicionais.',
      'carrot cake': 'As especiarias da cenoura harmonizam com chás aromáticos e vinhos amadeirados. Bebidas que complementam sua complexidade.',
      'black forest cake': 'A combinação de chocolate e cereja pede vinhos tintos frutados e licores. Bebidas que realçam a sofisticação desta sobremesa.'
    };

    return textos[boloQuery] || 'Esta deliciosa sobremesa combina com diversas bebidas especiais selecionadas por nosso sommelier.';
  }

  getDefaultBebidas(boloQuery) {
    const bebidasPorTipo = {
      'red velvet cake': [
        { nome: 'Moscato d\'Asti', tipo: 'vinho', descricao: 'Vinho doce italiano que realça a cremosidade', preco: 'R$ 45,00' },
        { nome: 'Café Cappuccino', tipo: 'cafe', descricao: 'Cremosidade que complementa o cream cheese', preco: 'R$ 8,00' },
        { nome: 'Chá Earl Grey', tipo: 'cha', descricao: 'Bergamota que equilibra a doçura', preco: 'R$ 6,00' }
      ],
      'chocolate cake': [
        { nome: 'Vinho do Porto', tipo: 'vinho', descricao: 'Doçura que equilibra o amargor do chocolate', preco: 'R$ 65,00' },
        { nome: 'Espresso Duplo', tipo: 'cafe', descricao: 'Intensidade que realça o cacau', preco: 'R$ 7,00' },
        { nome: 'Whisky Single Malt', tipo: 'destilado', descricao: 'Complexidade que complementa o chocolate', preco: 'R$ 120,00' }
      ],
      'strawberry cake': [
        { nome: 'Vinho Rosé', tipo: 'vinho', descricao: 'Frescor que realça os morangos', preco: 'R$ 35,00' },
        { nome: 'Chá de Frutas Vermelhas', tipo: 'cha', descricao: 'Harmonia perfeita com os sabores', preco: 'R$ 5,00' },
        { nome: 'Prosecco', tipo: 'espumante', descricao: 'Borbulhas que limpam o paladar', preco: 'R$ 55,00' }
      ]
    };

    return bebidasPorTipo[boloQuery] || [
      { nome: 'Café Especial', tipo: 'cafe', descricao: 'Harmonização clássica', preco: 'R$ 8,00' },
      { nome: 'Chá Premium', tipo: 'cha', descricao: 'Delicadeza que complementa', preco: 'R$ 6,00' },
      { nome: 'Vinho Selecionado', tipo: 'vinho', descricao: 'Escolha do sommelier', preco: 'R$ 45,00' }
    ];
  }

  getFallbackPairing(boloQuery) {
    return {
      texto: this.getDefaultPairingText(boloQuery),
      bebidas: this.getDefaultBebidas(boloQuery),
      curiosidades: [
        'A harmonização de sobremesas é uma arte que considera textura, doçura e acidez.',
        'Bebidas com taninos suaves complementam melhor sobremesas cremosas.',
        'A temperatura da bebida também influencia na harmonização perfeita.'
      ],
      nutricao: {
        calorias: '320-450 kcal por fatia',
        observacao: 'Valores aproximados baseados em receitas tradicionais'
      }
    };
  }

  async getNutritionInfo(boloQuery) {
    try {
      const data = await spoonacularRequest(SPOONACULAR_CONFIG.ENDPOINTS.NUTRITION_GUESS, {
        title: boloQuery
      });

      return {
        calorias: `${Math.round(data.calories?.value || 350)} kcal por fatia`,
        carboidratos: `${Math.round(data.carbs?.value || 45)}g`,
        proteinas: `${Math.round(data.protein?.value || 5)}g`,
        gorduras: `${Math.round(data.fat?.value || 15)}g`,
        observacao: 'Valores aproximados baseados em análise nutricional'
      };
    } catch (error) {
      return {
        calorias: '320-450 kcal por fatia',
        observacao: 'Valores aproximados baseados em receitas tradicionais'
      };
    }
  }

  async getIngredientCuriosity(ingrediente) {
    try {
      const data = await spoonacularRequest(SPOONACULAR_CONFIG.ENDPOINTS.INGREDIENT_SEARCH, {
        query: ingrediente,
        number: 1
      });

      if (data.results && data.results.length > 0) {
        const ingredient = data.results[0];
        return {
          nome: ingredient.name,
          curiosidade: ingredient.description || this.getDefaultCuriosity(ingrediente),
          beneficios: ingredient.possibleUnits || []
        };
      }
    } catch (error) {
      console.error('Erro ao buscar curiosidade:', error);
    }

    return {
      nome: ingrediente,
      curiosidade: this.getDefaultCuriosity(ingrediente),
      beneficios: []
    };
  }

  getDefaultCuriosity(ingrediente) {
    const curiosidades = {
      'chocolate': 'O chocolate contém mais de 300 compostos químicos diferentes, incluindo a feniletilamina, conhecida como "química do amor".',
      'morango': 'Os morangos são as únicas frutas que têm suas sementes do lado externo, com cerca de 200 sementes por fruta.',
      'limão': 'O limão siciliano tem origem na Índia e chegou ao Brasil através dos imigrantes italianos no século XIX.',
      'cenoura': 'As cenouras eram originalmente roxas! A variedade laranja foi desenvolvida na Holanda no século XVII.',
      'cream cheese': 'O cream cheese foi inventado por acidente em 1872 por um fazendeiro de Nova York tentando recriar o queijo francês Neufchâtel.'
    };

    return curiosidades[ingrediente.toLowerCase()] || `${ingrediente} é um ingrediente especial que adiciona sabor único às nossas receitas.`;
  }

  renderHarmonizacao(container, harmonizacao, boloNome) {
    const iconesBebidas = {
      vinho: '🍷',
      cafe: '☕',
      cha: '🍵',
      espumante: '🥂',
      destilado: '🥃',
      bebida: '🥤'
    };

    container.innerHTML = `
      <div class="pairing-content">
        <h4><i class="fas fa-wine-glass"></i> Harmonização Perfeita</h4>
        <p class="pairing-text">${harmonizacao.texto}</p>
        
        <div class="pairing-matches">
          ${harmonizacao.bebidas.map(bebida => `
            <div class="match-item">
              <div class="match-icon">${iconesBebidas[bebida.tipo] || '🥤'}</div>
              <div class="match-info">
                <h5>${bebida.nome}</h5>
                <p class="match-description">${bebida.descricao}</p>
                ${bebida.preco ? `<small class="match-price">${bebida.preco}</small>` : ''}
              </div>
            </div>
          `).join('')}
        </div>

        ${harmonizacao.nutricao ? `
          <div class="nutrition-info">
            <h5><i class="fas fa-chart-pie"></i> Informação Nutricional</h5>
            <p>${harmonizacao.nutricao.calorias}</p>
            ${harmonizacao.nutricao.carboidratos ? `<small>Carboidratos: ${harmonizacao.nutricao.carboidratos} | Proteínas: ${harmonizacao.nutricao.proteinas} | Gorduras: ${harmonizacao.nutricao.gorduras}</small>` : ''}
            <small>${harmonizacao.nutricao.observacao}</small>
          </div>
        ` : ''}

        ${harmonizacao.curiosidades.length > 0 ? `
          <div class="curiosities-info">
            <h5><i class="fas fa-lightbulb"></i> Curiosidades</h5>
            <ul>
              ${harmonizacao.curiosidades.map(curiosidade => `<li>${curiosidade}</li>`).join('')}
            </ul>
          </div>
        ` : ''}
      </div>
    `;
  }

  showSommelierSection() {
    const section = document.getElementById('sommelierSection');
    const grid = document.getElementById('harmonizacaoGrid');
    
    if (!section || !grid) return;

    // Mostrar seção
    section.style.display = 'block';
    
    // Gerar cards de harmonização para cada bolo
    grid.innerHTML = BOLOS_DATA.map(bolo => `
      <div class="harmonizacao-card" data-bolo-id="${bolo.id}">
        <div class="bolo-preview">
          <img src="${bolo.imagem}" alt="${bolo.nome}" style="width: 100%; height: 150px; object-fit: cover; border-radius: var(--border-radius); margin-bottom: 1rem;">
          <h3>${bolo.nome}</h3>
        </div>
        <button class="btn btn-secondary btn-harmonizar" data-bolo-query="${bolo.spoonacularQuery}">
          <i class="fas fa-wine-glass"></i>
          Descobrir Harmonização
        </button>
        <div class="harmonizacao-result hidden" id="harmonizacao-${bolo.id}">
          <div class="loading">
            <div class="spinner"></div>
            <p>Consultando nosso sommelier...</p>
          </div>
        </div>
      </div>
    `).join('');

    // Adicionar event listeners
    grid.addEventListener('click', async (e) => {
      if (e.target.classList.contains('btn-harmonizar') || e.target.closest('.btn-harmonizar')) {
        const button = e.target.closest('.btn-harmonizar');
        const boloQuery = button.dataset.boloQuery;
        const card = button.closest('.harmonizacao-card');
        const boloId = card.dataset.boloId;
        const resultDiv = document.getElementById(`harmonizacao-${boloId}`);
        
        // Mostrar loading
        resultDiv.classList.remove('hidden');
        button.disabled = true;
        
        try {
          // Buscar harmonização
          const harmonizacao = await this.getPairing(boloQuery);
          
          // Buscar informação nutricional
          const nutricao = await this.getNutritionInfo(boloQuery);
          harmonizacao.nutricao = nutricao;
          
          // Renderizar resultado
          this.renderHarmonizacao(resultDiv, harmonizacao, boloQuery);
        } catch (error) {
          resultDiv.innerHTML = `
            <div class="error-message">
              <i class="fas fa-exclamation-triangle"></i>
              <p>Nosso sommelier está ocupado no momento. Tente novamente mais tarde!</p>
            </div>
          `;
        } finally {
          button.disabled = false;
        }
      }
    });

    // Scroll para a seção
    section.scrollIntoView({ behavior: 'smooth' });
  }
}

// Inicializar serviço de harmonização
const harmonizacaoService = new HarmonizacaoService();
window.harmonizacaoService = harmonizacaoService;