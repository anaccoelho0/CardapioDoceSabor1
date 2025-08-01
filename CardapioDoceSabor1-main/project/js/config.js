// Configuração da Spoonacular API
const SPOONACULAR_CONFIG = {
  API_KEY: "SUA_CHAVE_AQUI", // Substitua pela sua chave da Spoonacular
  BASE_URL: "https://api.spoonacular.com",
  ENDPOINTS: {
    WINE_PAIRING: "/food/wine/pairing",
    INGREDIENT_SEARCH: "/food/ingredients/search",
    RECIPE_SEARCH: "/recipes/complexSearch",
    NUTRITION_GUESS: "/recipes/guessNutrition",
    INGREDIENT_INFO: "/food/ingredients"
  },
  RATE_LIMIT: {
    MAX_REQUESTS: 50,
    CURRENT_COUNT: 0,
    RESET_TIME: null
  }
};

// Rate limiting para não esgotar o plano gratuito
function checkRateLimit() {
  if (SPOONACULAR_CONFIG.RATE_LIMIT.CURRENT_COUNT >= SPOONACULAR_CONFIG.RATE_LIMIT.MAX_REQUESTS) {
    throw new Error("Limite de requisições diárias atingido. Tente novamente amanhã!");
  }
  SPOONACULAR_CONFIG.RATE_LIMIT.CURRENT_COUNT++;
}

// Função utilitária para fazer requisições à API
async function spoonacularRequest(endpoint, params = {}) {
  try {
    checkRateLimit();
    
    const url = new URL(SPOONACULAR_CONFIG.BASE_URL + endpoint);
    url.searchParams.append('apiKey', SPOONACULAR_CONFIG.API_KEY);
    
    Object.keys(params).forEach(key => {
      url.searchParams.append(key, params[key]);
    });

    const response = await fetch(url);
    
    if (!response.ok) {
      throw new Error(`Erro na API: ${response.status}`);
    }
    
    return await response.json();
  } catch (error) {
    console.error('Erro na requisição Spoonacular:', error);
    throw error;
  }
}

export { SPOONACULAR_CONFIG, spoonacularRequest };