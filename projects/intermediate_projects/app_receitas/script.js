/**
 * App de Receitas — Sabor & Arte
 * Lógica principal: API, busca, favoritos, categorias e modal.
 * API utilizada: TheMealDB (https://www.themealdb.com/api.php)
 */

document.addEventListener('DOMContentLoaded', () => {

    // ===== Constantes da API =====
    const API_BASE = 'https://www.themealdb.com/api/json/v1/1';
    const API_SEARCH = `${API_BASE}/search.php?s=`;
    const API_LOOKUP = `${API_BASE}/lookup.php?i=`;
    const API_RANDOM = `${API_BASE}/random.php`;
    const API_CATEGORIES = `${API_BASE}/categories.php`;
    const API_FILTER = `${API_BASE}/filter.php?c=`;
    const INGREDIENT_THUMB = 'https://www.themealdb.com/images/ingredients/';

    // ===== Elementos do DOM =====
    const searchInput = document.getElementById('search-input');
    const searchClear = document.getElementById('search-clear');
    const categoriesList = document.getElementById('categories-list');
    const catLoader = document.getElementById('cat-loader');
    const recipesGrid = document.getElementById('recipes-grid');
    const recipesTitle = document.getElementById('recipes-title');
    const resultsCount = document.getElementById('results-count');
    const loadingState = document.getElementById('loading-state');
    const emptyState = document.getElementById('empty-state');
    const modalOverlay = document.getElementById('modal-overlay');
    const recipeModal = document.getElementById('recipe-modal');
    const modalClose = document.getElementById('modal-close');
    const modalBody = document.getElementById('modal-body');
    const favFilterBtn = document.getElementById('fav-filter-btn');
    const favCount = document.getElementById('fav-count');
    const toast = document.getElementById('toast');

    // ===== Estado da Aplicação =====
    let favorites = loadFavorites();
    let activeCategory = null;
    let showingFavorites = false;
    let debounceTimer = null;

    // ===== Traduções e Dados Estáticos =====
    const categoryTranslations = {
        'Beef': 'Carne Bovina',
        'Chicken': 'Frango',
        'Dessert': 'Sobremesa',
        'Lamb': 'Cordeiro',
        'Miscellaneous': 'Diversos',
        'Pasta': 'Massas',
        'Pork': 'Carne Suína',
        'Seafood': 'Frutos do Mar',
        'Side': 'Acompanhamentos',
        'Starter': 'Entradas',
        'Vegan': 'Vegano',
        'Vegetarian': 'Vegetariano',
        'Breakfast': 'Café da Manhã',
        'Goat': 'Bode'
    };

    const ingredientTranslations = {
        'Ground Beef': 'Carne Moída',
        'Garlic': 'Alho',
        'Onion': 'Cebola',
        'Salt': 'Sal',
        'Pepper': 'Pimenta',
        'Plum Tomatoes': 'Tomates',
        'Water': 'Água',
        'Parsley': 'Salsa',
        'Beef': 'Carne Bovina',
        'Olive Oil': 'Azeite de Oliva',
        'Potatoes': 'Batatas',
        'Carrots': 'Cenouras',
        'Beef Stock': 'Caldo de Carne',
        'Spaghetti': 'Espaguete',
        'Bacon': 'Bacon',
        'Eggs': 'Ovos',
        'Parmesan': 'Queijo Parmesão',
        'Milk': 'Leite',
        'Flour': 'Farinha de Trigo',
        'Sugar': 'Açúcar',
        'Butter': 'Manteiga',
        'Chocolate': 'Chocolate',
        'Chicken Breast': 'Peito de Frango',
        'Peas': 'Ervilhas',
        'Puff Pastry': 'Massa Folhada',
        'Heavy Cream': 'Creme de Leite',
        'Mozzarela': 'Mussarela',
        'Lasagna Sheets': 'Massa de Lasanha',
        'Tomato Sauce': 'Molho de Tomate',
        'Beef Brisket': 'Peito de Boi (Brisket)',
        'Beef Fillet': 'Filé Bovino',
        'Beef Rump': 'Alcatra',
        'Soy Sauce': 'Molho de Soja',
        'Broccoli': 'Brócolis',
        'Ginger': 'Gengibre',
        'Sesame Oil': 'Óleo de Gergelim',
        'Cornstarch': 'Amido de Milho',
        'Shortening': 'Gordura Vegetal',
        'Tortillas': 'Tortilhas',
        'Beef Mince': 'Carne Moída',
        'Minced Beef': 'Carne Moída',
        'Beef rib': 'Costela Bovina',
        'Beef ribs': 'Costelas Bovinas',
        'Beef steak': 'Bife de Carne',
        'Red Wine': 'Vinho Tinto',
        'White Wine': 'Vinho Branco',
        'Mushrooms': 'Cogumelos',
        'Vegetable Oil': 'Óleo Vegetal',
        'Cumin': 'Cominho',
        'Paprika': 'Páprica',
        'Chili Powder': 'Pimenta em Pó',
        'Black Beans': 'Feijões Pretos',
        'Rice': 'Arroz',
        'Cheddar Cheese': 'Queijo Cheddar',
        'Burger Bun': 'Pão de Hambúrguer',
        'Tomato': 'Tomate',
        'Lettuce': 'Alface',
        'Mayonnaise': 'Maionese',
        'Sweetcorn': 'Milho',
        'Plain Flour': 'Farinha de Trigo',
        'Chicken Stock Cube': 'Caldo de Galinha',
        'Nutmeg': 'Noz-moscada',
        'Mustard Powder': 'Mostarda em Pó',
        'Squash': 'Abóbora',
        'Red pepper flakes': 'Pimenta Calabresa',
        'white wine': 'Vinho Branco',
        'bowtie pasta': 'Macarrão Gravatinha',
        'Red Onions': 'Cebolas Roxas',
        'Red Pepper': 'Pimentão Vermelho',
        'Chorizo': 'Chouriço',
        'Sun-Dried Tomatoes': 'Tomates Secos',
        'Basmati Rice': 'Arroz Basmati',
        'Tomato Puree': 'Extrato de Tomate',
        'Bay Leaves': 'Folhas de Louro',
        'Thyme': 'Tomilho',
        'Chicken Stock': 'Caldo de Galinha',
        'Dry White Wine': 'Vinho Branco',
        'Lemons': 'Limões',
        'Black Olives': 'Azeitonas Pretas',
        'Ginger Cordial': 'Suco de Gengibre',
        'Spring Onions': 'Cebolinha',
        'Coriander': 'Coentro',
        'Harissa Spice': 'Tempero Harissa',
        'Damascos Secos': 'Damascos Secos',
        'Chickpeas': 'Grão-de-bico',
        'Couscous': 'Cuscuz',
        'digestive biscuits': 'Biscoitos Digestivos',
        'Bramley apples': 'Maçãs',
        'Salted Butter': 'Manteiga com Sal',
        'caster sugar': 'Açúcar Refinado',
        'free-range eggs, beaten': 'Ovos Caipiras (batidos)',
        'ground almonds': 'Amêndoas Moídas',
        'almond extract': 'Extrato de Amêndoa',
        'flaked almonds': 'Amêndoas em Lascas',
        'plain flour': 'Farinha de Trigo',
        'chilled butter': 'Manteiga Gelada',
        'cold water': 'Água Fria',
        'raspberry jam': 'Geleia de Framboesa',
        'free-range egg, beaten': 'Ovo Caipira (batido)',
        'Baking Powder': 'Fermento em Pó',
        'Unsalted Butter': 'Manteiga Sem Sal',
        'Peanut Butter': 'Manteiga de Amendoim',
        'Granulated Sugar': 'Açúcar Granulado',
        'Cardamom': 'Cardamomo',
        'Buttermilk': 'Leite de Manteiga (Buttermilk)',
        'Powdered Sugar': 'Açúcar de Confeiteiro',
        'Raspberry Jam': 'Geleia de Framboesa',
        'Ricotta': 'Ricota',
        'Cinnamon': 'Canela',
        'Dark Rum': 'Rum Escuro',
        'Icing Sugar': 'Açúcar de Confeiteiro',
        'Fries': 'Batatas Fritas',
        'Doner Meat': 'Carne de Cordeiro (Döner)',
        'Garlic sauce': 'Molho de Alho',
        'Hotsauce': 'Molho Picante',
        'Gouda cheese': 'Queijo Gouda',
        'Chili Powder': 'Pimenta em Pó',
        'Lamb Loin Chops': 'Costeletas de Cordeiro',
        'Freekeh': 'Freekeh (Trigo Verde)',
        'Celery': 'Aipo',
        'Tomato Puree': 'Purê de Tomate',
        'Aubergine': 'Berinjela',
        'Greek Yogurt': 'Iogurte Grego',
        'White Cabbage': 'Repolho Branco',
        'Whole black peppercorns': 'Pimenta-do-reino em grãos',
        'Tarragon Leaves': 'Folhas de Estragão',
        'Gruyère': 'Queijo Gruyère',
        'French Lentils': 'Lentilhas Francesas',
        'Bay Leaf': 'Louro',
        'Dried white corn': 'Milho Branco Seco',
        'Dried white beans': 'Feijão Branco Seco',
        'Chorizo': 'Chouriço',
        'Duck Legs': 'Coxas de Pato',
        'Mincemeat': 'Carne Moída',
        'Filo Pastry': 'Massa Filo',
        'Melted Butter': 'Manteiga Derretida',
        'Allspice': 'Pimenta-da-Jamaica',
        'Turmeric': 'Cúrcuma',
        'Linguine Pasta': 'Massa Linguine',
        'Sugar Snap Peas': 'Ervilhas Tortas',
        'Garlic Clove': 'Dente de Alho',
        'Red Chilli': 'Pimenta Vermelha',
        'King Prawns': 'Camarões Grandes',
        'Cherry Tomatoes': 'Tomates Cereja',
        'Basil Leaves': 'Folhas de Manjericão',
        'Fromage Frais': 'Queijo Fresco (Fromage Frais)',
        'Caster Sugar': 'Açúcar Refinado',
        'Heavy Cream': 'Creme de Leite Fresco',
        'Clotted Cream': 'Creme de Leite Espesso (Clotted Cream)',
        'Corn Flour': 'Amido de Milho',
        'Nutmeg': 'Noz-moscada',
        'Macaroni': 'Macarrão Caracol (Macaroni)',
        'Plain Flour': 'Farinha de Trigo',
        'Mustard Powder': 'Mostarda em Pó',
        'Whole Milk': 'Leite Integral',
        'Monterey Jack Cheese': 'Queijo Monterey Jack',
        'Pilchards': 'Sardinhas (Pilchards)',
        'Black Olives': 'Azeitonas Pretas',
        'Minced Beef': 'Carne Moída',
        'Lasagne Sheets': 'Folhas de Lasanha',
        'Creme Fraiche': 'Creme Fraiche',
        'Mozzarella Balls': 'Bolinhas de Muçarela',
        'Cajun': 'Tempero Cajun',
        'white fish': 'Peixe Branco',
        'little gem lettuce': 'Alface Baby',
        'Floury Potatoes': 'Batatas Farinhentas (para purê)',
        'Semi-skimmed Milk': 'Leite Semidesnatado',
        'White Fish Fillets': 'Filés de Peixe Branco',
        'Double Cream': 'Creme de Leite Espesso',
        'Jerusalem Artichokes': 'Alcachofras de Jerusalém',
        'Dill': 'Endro (Dill)',
        'Fennel': 'Erva-doce (Funchal)',
        'Tinned Tomatos': 'Tomates em Lata',
        'Butter Beans': 'Feijão Manteiga',
        'Clams': 'Mariscos (Ameijoas)',
        'Red Snapper': 'Pargo Vermelho',
        'Red Pepper': 'Pimentão Vermelho',
        'Yellow Pepper': 'Pimentão Amarelo',
        'Scotch Bonnet': 'Pimenta Scotch Bonnet',
        'Malt Vinegar': 'Vinagre de Malte',
        'cayenne pepper': 'Pimenta Caiena',
        'flour tortilla': 'Tortilha',
        'Sherry vinegar': 'Vinagre de Xerez',
        'Crusty Bread': 'Pão Italiano',
        'Brussels Sprouts': 'Couve-de-bruxelas',
        'Egg Roll Wrappers': 'Massa de Rolinho Primavera',
        'Ground Pork': 'Carne Suína Moída',
        'Duck Sauce': 'Molho Agridoce',
        'Semolina': 'Semolina',
        'Vegetable Stock': 'Caldo de Legumes',
        'Brie': 'Queijo Brie',
        'Prosciutto': 'Presunto de Parma',
        'Filo Pastry': 'Massa Filo',
        'Yeast': 'Fermento Biológico',
        'Caster Sugar': 'Açúcar Refinado',
        'White Bread Mix': 'Mistura para Pão Branco',
        'Rapeseed Oil': 'Óleo de Canola',
        'Stilton Cheese': 'Queijo Stilton',
        'Clams': 'Vôngoles',
        'Double Cream': 'Creme de Leite Fresco',
        'Parmesan Cheese': 'Queijo Parmesão',
        'White Vinegar': 'Vinagre Branco',
        'Tomato Puree': 'Extrato de Tomate',
        'Passata': 'Molho de Tomate (Passata)',
        'Vegetable Stock Cube': 'Cubo de Caldo de Legumes',
        'Whole Milk': 'Leite Integral',
        'White bread': 'Pão Branco',
        'Almonds': 'Amêndoas',
        'Baby Aubergine': 'Mini Berinjela',
        'Fennel': 'Erva-doce',
        'Courgettes': 'Abobrinha',
        'Paella Rice': 'Arroz para Paella',
        'Saffron': 'Açafrão',
        'Green Beans': 'Vagem',
        'Cilantro': 'Coentro',
        'Padron peppers': 'Pimentões Padrón',
        'green red lentils': 'Lentilhas Verdes/Vermelhas',
        'zucchini': 'Abobrinha',
        'vegan butter': 'Manteiga Vegana',
        'soya milk': 'Leite de Soja',
        'Self-raising Flour': 'Farinha com Fermento',
        'coco sugar': 'Açúcar de Coco',
        'cacao': 'Cacau em Pó',
        'flax eggs': 'Ovos de Linhaça (Linhaça + Água)',
        'almond milk': 'Leite de Amêndoas',
        'Paprika': 'Páprica',
        'Tinned Tomatos': 'Tomates Pelados em Lata',
        'Basil Leaves': 'Folhas de Manjericão',
        'Green Pepper': 'Pimentão Verde',
        'Red Onions': 'Cebola Roxa',
        'Plum Tomatoes': 'Tomates Ameixa',
        'Aubergine': 'Berinjela',
        'Vegetable Oil': 'Óleo Vegetal',
        'Bread': 'Pão',
        'Hummus': 'Homus',
        'Walnuts': 'Nozes',
        'Cherry Tomatoes': 'Tomates Cereja',
        'Couscous': 'Cuscuz',
        'Mint': 'Hortelã',
        'Goats Cheese': 'Queijo de Cabra',
        'Avocado': 'Abacate',
        'Natural Yoghurt': 'Iogurte Natural',
        'Baby New Potatoes': 'Batatas Novas',
        'Hot Chilli Powder': 'Pimenta em Pó Picante',
        'Cumin Seeds': 'Sementes de Cominho',
        'Tortillas': 'Tortilhas',
        'Sunflower Oil': 'Óleo de Girassol',
        'Clear Honey': 'Mel Limpo',
        'Bicarbonate Of Soda': 'Bicarbonato de Sódio',
        'Bryndza cheese': 'Queijo Bryndza (Ovelha)',
        'Sweet Potatoes': 'Batata-doce',
        'Barbeque Sauce': 'Molho Barbecue',
        'Tomato Ketchup': 'Ketchup',
        'Sour Cream': 'Creme Azedo (Sour Cream)',
        'Dried Oregano': 'Orégano Seco',
        'Full fat sour cream': 'Creme Azedo (Gordo)',
        'Buckwheat Flour': 'Farinha de Trigo Sarraceno',
        'Maple Syrup': 'Xarope de Bordo',
        'Puff Pastry': 'Massa Folhada',
        'Black Pudding': 'Salsicha de Sangue (Morcela)',
        'Sausages': 'Salsichas',
        'Bacon': 'Bacon',
        'Mushrooms': 'Cogumelos',
        'Icing Sugar': 'Açúcar de Confeiteiro',
        'Vanilla Extract': 'Extrato de Baunilha',
        'Strawberries': 'Morangos',
        'Raspberries': 'Framboesas',
        'Blackberries': 'Amoras',
        'Garlic Clove': 'Dente de Alho',
        'Allspice': 'Pimenta da Jamaica',
        'Goat Meat': 'Carne de Bode',
        'Jamaican Curry Powder': 'Curry Jamaicano em Pó',
        'Ground Ginger': 'Gengibre em Pó',
        'All-purpose Seasoning': 'Tempero Variado (All-purpose)',
        'Scotch Bonnet': 'Pimenta Scotch Bonnet',
        'Russet Potato': 'Batata Russet',
        'Corn Flour': 'Farinha de Milho'
    };

    const measureTranslations = {
        'cup': 'xícara',
        'cups': 'xícaras',
        'tsp': 'colher de chá',
        'tbsp': 'colher de sopa',
        'g': 'g',
        'kg': 'kg',
        'ml': 'ml',
        'l': 'l',
        'oz': 'onça',
        'lb': 'libra',
        'lbs': 'libras',
        'pinch': 'pitada',
        'dash': 'pitada',
        'slice': 'fatia',
        'slices': 'fatias',
        'clove': 'dente',
        'cloves': 'dentes',
        '1 lb': '450g',
        '2 Lbs': '900g',
        '1 packet': '1 pacote',
        '1 Packet': '1 Pacote',
        '1 medium': '1 média',
        'To serve': 'Para servir',
        'To Glaze': 'Para pincelar',
        'Dash': 'Um fio',
        '1 litre hot': '1 litro quente',
        '1 Head chopped': '1 cabeça picada',
        '1 knob': '1 pedaço',
        'Topping': 'Cobertura',
        '1 \u00bd tbsp': '1 1/2 colher de sopa',
        '50 ml': '50 ml',
        '6 small': '6 pequenas',
        '4 small': '4 pequenas',
        '1 tsp': '1 colher de chá',
        '200ml': '200ml',
        '700ml': '700ml',
        'Handful': 'Punhado',
        '16 ounces': '450g',
        '1/4 cup': '1/4 xícara',
        '1/2 cup': '1/2 xícara',
        '1/3 cup raw': '1/3 xícara (cru)',
        '300g': '300g',
        '3 sliced thinly': '3 fatiadas finas',
        '1 Diced': '1 em cubos',
        '1 tablespoon chopped': '1 colher de sopa picada',
        '1 clove peeled crushed': '1 dente descascado e amassado',
        'Splash': 'Um pouco',
        'Juice of 1/2': 'Suco de 1/2',
        'Zest and juice of 1': 'Raspas e suco de 1',
        '3 Large': '3 Grandes',
        'can': 'lata',
        'jar': 'pote',
        'package': 'pacote',
        'bar': 'barra',
        'sprig': 'ramo',
        'unit': 'unidade',
        'to taste': 'a gosto',
        'crushed': 'esmagado',
        'chopped': 'picado',
        'diced': 'em cubos',
        'finely chopped': 'bem picado',
        'shredded': 'desfiado',
        'grated': 'ralado',
        'large': 'grandes',
        'knob': 'pedaço',
        'head': 'cabeça',
        '8-ounce': '225g',
        'sliced': 'fatiado',
        '16 ounces': '450g',
        'tblsp': 'colher de sopa',
        'drizzle': 'fio',
        'handful': 'punhado',
        '6oz': '170g',
        '3oz': '85g',
        '7oz': '200g',
        '1¾oz': '50g',
        '4½oz': '125g',
        '2½oz': '70g',
        'sprinking': 'polvilhar',
        '1 tbs': '1 colher de sopa',
        '1 finely sliced': '1 unidade fatiada finamente',
        '1 beaten': '1 unidade batida',
        '2 cups': '2 xícaras',
        '3/4 cup': '3/4 xícara',
        'Sprinkling': 'Polvilhar',
        '1 knob': '1 pedaço',
        '125g': '125g',
        '300ml': '300ml',
        '1tsp': '1 colher de chá',
        'Garnish': 'Decorar',
        '3 Medium': '3 Médias',
        '2 strips': '2 fatias',
        '1 tbs': '1 colher de sopa',
        '1 1/4 oz': '35g',
        '1 1/4 cup': '1 1/4 xícara',
        'Minced': 'Picado',
        '1  bunch': '1 maço',
        '4 large': '4 unidades grandes',
        '1/4 cup': '1/4 de xícara',
        '1/2 tbs': '1/2 colher de sopa',
        '1/4 tsp': '1/4 de colher de chá',
        '2 1/2 Tbs': '2 1/2 colheres de sopa',
        '2 Pounds': '900g',
        '1 x 300ml': '300ml',
        '1 pot': '1 pote',
        'Bunch': 'Maço',
        '2 sprigs': '2 ramos',
        '4 fillets': '4 filés',
        'Grating': 'Ralado',
        'Grated zest of 1': 'Raspas de 1 limão',
        'Juice of 1': 'Suco de 1 limão',
        'For Greasing': 'Para untar',
        'Sprinkling': 'Polvilhar',
        '1 scoop': '1 bola',
        'Grated Zest of 2': 'Raspas de 2 unidades',
        '250 Grams': '250g',
        '500 Grams': '500g',
        '2.5 tbsp': '2 1/2 colheres de sopa',
        '1/2 tsp': '1/2 colher de chá',
        '1 chopped': '1 picada',
        '6 cloves sliced': '6 dentes fatiados',
        '3 sprigs': '3 ramos',
        '1 large': '1 grande',
        '1 Bulb': '1 cabeça',
        '3rd': '1/3',
        '4 Cloves Crushed': '4 dentes esmagados',
        'To taste': 'a gosto',
        '1 bunch': '1 maço',
        '14 oz jar': '400g (pote)',
        '3 Medium': '3 unidades médias',
        '2 cloves chopped': '2 dentes picados',
        '3 Lbs': '1.4kg',
        '1 head': '1 unidade',
        '5 tablespoons': '5 colheres de sopa',
        '2 knobs': '2 pedaços',
        '2 sticks': '2 talos',
        '2 1/4 cups': '2 1/4 xícaras',
        '4 cloves': '4 dentes',
        '1.5 tbs minced': '1.5 colher de sopa picada',
        '1 lb': '450g',
        '1 Stick': '1 talo',
        '1 large': '1 unidade grande',
        '24 Skinned': '24 unidades (sem casca)',
        'Leaves': 'Folhas',
        'to serve': 'para servir',
        'Grated': 'Ralado',
        'Handful': 'Um punhado',
        'Shaved': 'Em lascas',
        '8 slices': '8 fatias',
        '4 slices': '4 fatias'
    };

    // Receitas curadas em Português para a home e categorias populares
    const localRecipes = [
        {
            idMeal: '52844',
            strMeal: 'Lasanha à Bolonhesa Clássica',
            strCategory: 'Pasta',
            strArea: 'Italiana',
            strMealThumb: 'https://www.themealdb.com/images/media/meals/wtsvxx1511296896.jpg',
            strIngredient1: 'Mussarela', strMeasure1: '200g',
            strIngredient2: 'Carne Moída', strMeasure2: '500g',
            strIngredient3: 'Massa de Lasanha', strMeasure3: '1 pacote',
            strIngredient4: 'Molho de Tomate', strMeasure4: '1 lata',
            strInstructions: '1. Cozinhe a carne moída com temperos a gosto.\n2. Em um refratário, monte camadas de massa, molho, carne e queijo.\n3. Repita até preencher a forma.\n4. Cubra com bastante queijo.\n5. Asse por 30-40 minutos até dourar.\n6. Deixe descansar por 10 minutos antes de servir.',
            strYoutube: 'https://www.youtube.com/watch?v=1IszT_guI08'
        },
        {
            idMeal: '52952',
            strMeal: 'Almôndegas Argelinas (Kefta)',
            strCategory: 'Beef',
            strArea: 'Argelina',
            strMealThumb: 'images/Almôndegas Argelinas (Kefta).png',
            strIngredient1: 'Carne Moída', strMeasure1: '500g',
            strIngredient2: 'Alho', strMeasure2: '4 dentes picados',
            strIngredient3: 'Cebola', strMeasure3: '1 picada',
            strIngredient4: 'Tomates', strMeasure4: '3 picados',
            strIngredient5: 'Salsa', strMeasure5: '1 colher de chá',
            strInstructions: '1. Misture a carne moída com metade do alho e a cebola picada.\n2. Modele pequenas almôndegas.\n3. Em uma panela, refogue o restante do alho com os tomates.\n4. Adicione as almôndegas e cozinhe por 15-20 minutos em fogo baixo.\n5. Finalize com salsa fresca.',
            strYoutube: 'https://www.youtube.com/watch?v=kBPdbdlEXqQ'
        },
        {
            idMeal: '52903',
            strMeal: 'Arepa Pabellón (Carne Desfiada)',
            strCategory: 'Beef',
            strArea: 'Venezuelana',
            strMealThumb: 'https://www.themealdb.com/images/media/meals/1550441882.jpg',
            strIngredient1: 'Carne de Sol (desfiada)', strMeasure1: '300g',
            strIngredient2: 'Farinha de milho', strMeasure2: '2 xícaras',
            strIngredient3: 'Feijão Preto', strMeasure3: '1 xícara',
            strIngredient4: 'Banana da Terra', strMeasure4: '1 frita',
            strInstructions: '1. Prepare a massa da arepa com água e sal, e grelhe até dourar.\n2. Recheie a arepa com a carne desfiada temperada, o feijão preto e as fatias de banana frita.\n3. Pode-se adicionar queijo ralado por cima.',
            strYoutube: ''
        },
        {
            idMeal: '52904',
            strMeal: 'Arepa Pelúa (Carne e Queijo)',
            strCategory: 'Beef',
            strArea: 'Venezuelana',
            strMealThumb: 'images/arepa_pelua.png',
            strIngredient1: 'Carne Moída', strMeasure1: '300g',
            strIngredient2: 'Queijo Ralado', strMeasure2: '200g',
            strIngredient3: 'Farinha de Milho', strMeasure3: '2 xícaras',
            strInstructions: '1. Prepare as arepas grelhadas.\n2. Recheie com carne moída bem temperada e finalize com bastante queijo ralado que derreta no calor da carne.',
            strYoutube: ''
        },
        {
            idMeal: '53000',
            strMeal: 'Churrasco (Asado Argentino)',
            strCategory: 'Beef',
            strArea: 'Argentina',
            strMealThumb: 'images/asado_argentino.png',
            strIngredient1: 'Costela Bovina', strMeasure1: '2kg',
            strIngredient2: 'Linguiça Parrillera', strMeasure2: '4 unidades',
            strIngredient3: 'Sal Grosso', strMeasure3: 'a gosto',
            strInstructions: '1. Acenda o fogo e deixe as brasas bem quentes.\n2. Tempere a costela com sal grosso.\n3. Coloque a carne na grelha com o osso voltado para baixo.\n4. Deixe assar lentamente por cerca de 1 hora e meia, depois vire e deixe por mais 30 minutos.\n5. Sirva com molho chimichurri.',
            strYoutube: ''
        },
        {
            idMeal: '52812',
            strMeal: 'Hambúrguer Australiano',
            strCategory: 'Beef',
            strArea: 'Australiana',
            strMealThumb: 'images/hamburguer_australiano.png',
            strIngredient1: 'Carne Moída para Hambúrguer', strMeasure1: '500g',
            strIngredient2: 'Pão de Hambúrguer', strMeasure2: '4 unidades',
            strIngredient3: 'Batata Frita', strMeasure3: 'Porção',
            strIngredient4: 'Queijo Cheddar', strMeasure4: '4 fatias',
            strInstructions: '1. Modele os hambúrgueres e grelhe em fogo alto.\n2. Coloque o queijo para derreter sobre a carne.\n3. Monte o pão com carne, queijo, alface e tomate.\n4. Sirva com as batatas fritas crocantes.',
            strYoutube: ''
        },
        {
            idMeal: '52824',
            strMeal: 'Carne com Brócolis (Oriental)',
            strCategory: 'Beef',
            strArea: 'Chinesa',
            strMealThumb: 'https://www.themealdb.com/images/media/meals/1529446352.jpg',
            strIngredient1: 'Filé Bovino', strMeasure1: '400g',
            strIngredient2: 'Brócolis', strMeasure2: '1 maço',
            strIngredient3: 'Molho de Soja', strMeasure3: '100ml',
            strIngredient4: 'Gengibre', strMeasure4: '1 colher de chá',
            strInstructions: '1. Corte a carne em tiras finas e refogue em fogo alto.\n2. Adicione os brócolis pré-cozidos.\n3. Despeje o molho de soja e o gengibre.\n4. Cozinhe por mais 3 minutos até o molho reduzir levemente.',
            strYoutube: ''
        },
        {
            idMeal: '52893',
            strMeal: 'Bolo de Chocolate com Calda',
            strCategory: 'Dessert',
            strArea: 'Francesa',
            strMealThumb: 'images/bolo_chocolate_frances.png',
            strIngredient1: 'Chocolate Meio Amargo', strMeasure1: '200g',
            strIngredient2: 'Manteiga', strMeasure2: '100g',
            strIngredient3: 'Açúcar', strMeasure3: '1 xícara',
            strIngredient4: 'Ovos', strMeasure4: '3',
            strIngredient5: 'Farinha de Trigo', strMeasure5: '1/2 xícara',
            strInstructions: '1. Derreta o chocolate com a manteiga.\n2. Bata os ovos com o açúcar até obter um creme claro.\n3. Misture o chocolate derretido.\n4. Adicione a farinha peneirada delicadamente.\n5. Asse em forno pré-aquecido a 180°C por 20-25 minutos.\n6. O centro deve ficar levemente úmido.',
            strYoutube: 'https://www.youtube.com/watch?v=CcCl5vM6yZE'
        },
        {
            idMeal: '52854',
            strMeal: 'Panquecas Americanas com Mel',
            strCategory: 'Dessert',
            strArea: 'Americana',
            strMealThumb: 'https://www.themealdb.com/images/media/meals/rwuyqx1511383174.jpg',
            strIngredient1: 'Farinha de Trigo', strMeasure1: '1 xícara',
            strIngredient2: 'Leite', strMeasure2: '1 xícara',
            strIngredient3: 'Ovo', strMeasure3: '1',
            strIngredient4: 'Fermento', strMeasure4: '1 colher de sopa',
            strInstructions: '1. Misture os ingredientes secos.\n2. Adicione o leite e o ovo e misture até incorporar (não bata muito).\n3. Aqueça uma frigideira untada.\n4. Despeje conchas da massa e dore dos dois lados.\n5. Sirva com mel, frutas ou xarope.',
            strYoutube: 'https://www.youtube.com/watch?v=FLnjpnneXYQ'
        },
        {
            idMeal: '52768',
            strMeal: 'Torta de Maçã com Amêndoas (Frangipane)',
            strCategory: 'Dessert',
            strArea: 'Britânica',
            strMealThumb: 'https://www.themealdb.com/images/media/meals/wxywrq1468235067.jpg',
            strIngredient1: 'Biscoitos Digestivos', strMeasure1: '175g',
            strIngredient2: 'Manteiga', strMeasure2: '75g',
            strIngredient3: 'Maçãs', strMeasure3: '200g',
            strIngredient4: 'Manteiga com Sal', strMeasure4: '75g',
            strIngredient5: 'Açúcar Refinado', strMeasure5: '75g',
            strIngredient6: 'Ovos Caipiras (batidos)', strMeasure6: '2',
            strIngredient7: 'Amêndoas Moídas', strMeasure7: '75g',
            strIngredient8: 'Extrato de Amêndoa', strMeasure8: '1 colher de chá',
            strIngredient9: 'Amêndoas em Lascas', strMeasure9: '50g',
            strInstructions: '1. Triture os biscoitos e misture com manteiga derretida para a base. 2. Bata 75g de manteiga e o açúcar até ficar fofo, misture os ovos e as amêndoas moídas. 3. Fatie as maçãs e coloque sobre a base na forma. 4. Cubra com o recheio de amêndoas e finalize com as amêndoas em lascas por cima. 5. Asse a 200°C por 20-25 min até dourar. 6. Deixe esfriar por 15 min antes de servir.',
            strYoutube: 'https://www.youtube.com/watch?v=rp8Slv4INLk'
        },
        {
            idMeal: '52767',
            strMeal: 'Torta Bakewell de Framboesa',
            strCategory: 'Dessert',
            strArea: 'Britânica',
            strMealThumb: 'https://www.themealdb.com/images/media/meals/wyrqqq1468233628.jpg',
            strIngredient1: 'Farinha de Trigo', strMeasure1: '175g',
            strIngredient2: 'Manteiga Gelada', strMeasure2: '75g',
            strIngredient3: 'Água Fria', strMeasure3: '2-3 colheres de sopa',
            strIngredient4: 'Geleia de Framboesa', strMeasure4: '1 colher de sopa',
            strIngredient5: 'Manteiga', strMeasure5: '125g',
            strIngredient6: 'Açúcar Refinado', strMeasure6: '125g',
            strIngredient7: 'Amêndoas Moídas', strMeasure7: '125g',
            strIngredient8: 'Ovo Caipira (batido)', strMeasure8: '1',
            strIngredient9: 'Extrato de Amêndoa', strMeasure9: '1/2 colher de chá',
            strIngredient10: 'Amêndoas em Lascas', strMeasure10: '50g',
            strInstructions: '1. Prepare a massa misturando farinha e manteiga gelada, adicionando água até formar a massa. 2. Forre uma forma de 20cm e gele por 30 min. 3. Asse a massa vazia por 15 min a 200°C. 4. Espalhe a geleia sobre o fundo. 5. Misture a manteiga derretida, açúcar, amêndoas, ovo e extrato. 6. Coloque sobre a geleia, salpique amêndoas em lascas e asse por 35 min.',
            strYoutube: 'https://www.youtube.com/watch?v=1ahpSTf_Pvk'
        },
        {
            idMeal: '53049',
            strMeal: 'Panqueca Recheada Malásia (Apam Balik)',
            strCategory: 'Dessert',
            strArea: 'Malásia',
            strMealThumb: 'https://www.themealdb.com/images/media/meals/adxcbq1619787919.jpg',
            strIngredient1: 'Leite', strMeasure1: '200ml',
            strIngredient2: 'Óleo', strMeasure2: '60ml',
            strIngredient3: 'Ovos', strMeasure3: '2',
            strIngredient4: 'Farinha de Trigo', strMeasure4: '160g',
            strIngredient5: 'Fermento em Pó', strMeasure5: '3 colheres de chá',
            strIngredient6: 'Sal', strMeasure6: '1/2 colher de chá',
            strIngredient7: 'Manteiga Sem Sal', strMeasure7: '25g',
            strIngredient8: 'Açúcar', strMeasure8: '45g',
            strIngredient9: 'Manteiga de Amendoim', strMeasure9: '3 colheres de sopa',
            strInstructions: '1. Misture leite, óleo e ovos. Peneire farinha, fermento e sal na mistura e bata bem. 2. Aqueça uma frigideira e espalhe uma camada fina da massa. Cozinhe por 60s até borbulhar. 3. Adicione manteiga, açúcar e manteiga de amendoim por cima. 4. Dobre a panqueca ao meio quando o fundo dourar e corte em fatias.',
            strYoutube: 'https://www.youtube.com/watch?v=6R8ffRRJcrg'
        },
        {
            idMeal: '53120',
            strMeal: 'Bolinhos de Panqueca Dinamarqueses (Æbleskiver)',
            strCategory: 'Dessert',
            strArea: 'Norueguesa',
            strMealThumb: 'https://www.themealdb.com/images/media/meals/wkhg581762773124.jpg',
            strIngredient1: 'Farinha de Trigo', strMeasure1: '2 xícaras',
            strIngredient2: 'Sal', strMeasure2: '1 colher de chá',
            strIngredient3: 'Açúcar Granulado', strMeasure3: '2 colheres de sopa',
            strIngredient4: 'Fermento em Pó', strMeasure4: '1 colher de chá',
            strIngredient5: 'Cardamomo', strMeasure5: '1/2 colher de chá',
            strIngredient6: 'Ovos', strMeasure6: '3',
            strIngredient7: 'Buttermilk', strMeasure7: '2 xícaras',
            strIngredient8: 'Manteiga', strMeasure8: 'Para untar',
            strIngredient9: 'Açúcar de Confeiteiro', strMeasure9: 'Para polvilhar',
            strIngredient10: 'Geleia de Framboesa', strMeasure10: '1 bola',
            strInstructions: '1. Misture os ingredientes secos. 2. Adicione as gemas e o buttermilk e misture até ficar homogêneo. 3. Bata as claras em neve e incorpore delicadamente. 4. Aqueça a forma de Æbleskiver, unte com manteiga e preencha as cavidades. 5. Gire os bolinhos 1/4 por vez com um espeto até dourarem por igual. 6. Sirva com açúcar e geleia.',
            strYoutube: 'https://www.youtube.com/watch?v=51AACE2C82038350B94751AACE2C82038350B947'
        },
        {
            idMeal: '52961',
            strMeal: 'Pudim de Ricota Italiano (Budino)',
            strCategory: 'Dessert',
            strArea: 'Italiana',
            strMealThumb: 'https://www.themealdb.com/images/media/meals/1549542877.jpg',
            strIngredient1: 'Ricota', strMeasure1: '500g',
            strIngredient2: 'Ovos', strMeasure2: '4 grandes',
            strIngredient3: 'Farinha de Trigo', strMeasure3: '3 colheres de sopa',
            strIngredient4: 'Açúcar', strMeasure4: '250g',
            strIngredient5: 'Canela', strMeasure5: '1 colher de chá',
            strIngredient6: 'Raspas de Limão', strMeasure6: 'De 2 unidades',
            strIngredient7: 'Rum Escuro', strMeasure7: '5 colheres de sopa',
            strIngredient8: 'Açúcar de Confeiteiro', strMeasure8: 'Polvilhar',
            strInstructions: '1. Amasse a ricota e bata com as gemas, farinha, açúcar, canela, raspas de limão e rum. 2. Bata as claras em neve e incorpore à mistura. 3. Despeje em uma forma untada e enfarinhada (25cm). 4. Asse a 180°C por 40 min até ficar firme. 5. Sirva morno ou frio polvilhado com açúcar de confeiteiro.',
            strYoutube: 'https://www.youtube.com/watch?v=6dzd6Ra6sb4'
        },
        {
            idMeal: '52814',
            strMeal: 'Torta de Frango Cremosa',
            strCategory: 'Chicken',
            strArea: 'Britânica',
            strMealThumb: 'images/torta_frango_cremosa.png',
            strIngredient1: 'Peito de Frango', strMeasure1: '500g',
            strIngredient2: 'Massa Folhada', strMeasure2: '1 rolo',
            strIngredient3: 'Creme de Leite', strMeasure3: '1 lata',
            strIngredient4: 'Ervilhas', strMeasure4: '1 lata',
            strInstructions: '1. Refogue o frango desfiado com temperos.\n2. Adicione o creme de leite e as ervilhas.\n3. Coloque em um refratário e cubra com a massa folhada.\n4. Pincele com gema.\n5. Asse até a massa ficar dourada e crocante.',
            strYoutube: ''
        },
        {
            idMeal: '52820',
            strMeal: 'Frango Curry Indiano',
            strCategory: 'Chicken',
            strArea: 'Indiana',
            strMealThumb: 'images/frango_curry_indiano.png',
            strIngredient1: 'Peito de Frango', strMeasure1: '500g',
            strIngredient2: 'Curry em pó', strMeasure2: '2 colheres de sopa',
            strIngredient3: 'Leite de Coco', strMeasure3: '200ml',
            strIngredient4: 'Cebola', strMeasure4: '1',
            strInstructions: '1. Refogue a cebola e o frango.\n2. Adicione o curry e misture bem.\n3. Despeje o leite de coco e deixe reduzir o molho.\n4. Cozinhe por 10 minutos.\n5. Sirva com arroz basmati.',
            strYoutube: 'https://www.youtube.com/watch?v=n7e9f4a_R7A'
        },
        {
            idMeal: '52846',
            strMeal: 'Ensopado de Frango e Cogumelos',
            strCategory: 'Chicken',
            strArea: 'Britânica',
            strMealThumb: 'https://www.themealdb.com/images/media/meals/uuuspp1511297945.jpg',
            strIngredient1: 'Manteiga', strMeasure1: '50g',
            strIngredient2: 'Cebola', strMeasure2: '1 picada',
            strIngredient3: 'Cogumelos', strMeasure3: '100g',
            strIngredient4: 'Farinha de Trigo', strMeasure4: '40g',
            strIngredient5: 'Caldo de Galinha', strMeasure5: '1 cubo',
            strIngredient6: 'Noz-moscada', strMeasure6: 'uma pitada',
            strIngredient7: 'Frango', strMeasure7: '250g cozido',
            strInstructions: 'Aqueça o forno a 200°C. Coloque a manteiga em uma panela média e leve ao fogo. Adicione a cebola e cozinhe por 5 minutos. Adicione os cogumelos. Quando cozidos, acrescente a farinha para fazer um roux. Adicione o caldo de frango aos poucos, mexendo sempre. Tempere com pimenta, noz-moscada e mostarda em pó. Leve ao fogo até engrossar. Adicione o frango cozido e vegetais. Transfira para um refratário, cubra com fatias de batata. Pincele com manteiga e asse por 35 minutos até dourar.',
            strYoutube: 'https://www.youtube.com/watch?v=bXKWu4GojNI'
        },
        {
            idMeal: '52796',
            strMeal: 'Frango Alfredo Primavera',
            strCategory: 'Chicken',
            strArea: 'Italiana',
            strMealThumb: 'https://www.themealdb.com/images/media/meals/syqypv1486981727.jpg',
            strIngredient1: 'Frango', strMeasure1: '500g',
            strIngredient2: 'Macarrão Gravatinha', strMeasure2: '450g',
            strIngredient3: 'Creme de Leite', strMeasure3: '1/2 xícara',
            strIngredient4: 'Queijo Parmesão', strMeasure4: '1 xícara ralado',
            strIngredient5: 'Vinho Branco', strMeasure5: '1/2 xícara',
            strInstructions: 'Aqueça manteiga e azeite em uma frigideira grande. Tempere o frango com sal e pimenta e grelhe por 5-7 minutos de cada lado. Cozinhe a massa al dente em água com sal. Reserve meia xícara da água do cozimento. Refogue os vegetais na mesma frigideira do frango até ficarem macios. Adicione o alho por 1 minuto. Deglaceie com vinho branco. Adicione leite, creme de leite e a água da massa. Deixe reduzir. Misture o queijo parmesão e a massa cozida. Finalize com salsa.',
            strYoutube: 'https://www.youtube.com/watch?v=qCIbq8HywpQ'
        },
        {
            idMeal: '52934',
            strMeal: 'Frango à Basca',
            strCategory: 'Chicken',
            strArea: 'Francesa',
            strMealThumb: 'https://www.themealdb.com/images/media/meals/wruvqv1511880994.jpg',
            strIngredient1: 'Frango', strMeasure1: '1.5kg em pedaços',
            strIngredient2: 'Chouriço', strMeasure2: '130g',
            strIngredient3: 'Pimentão Vermelho', strMeasure3: '3 grandes',
            strIngredient4: 'Arroz Basmati', strMeasure4: '300g',
            strInstructions: 'Pré-aqueça o forno a 180°C. Doure os pedaços de frango em azeite e manteiga, temperando com sal e pimenta. Reserve. Refogue as cebolas e pimentões até ficarem macios. Adicione o chouriço, tomates secos e alho por 2-3 minutos. Adicione o arroz e misture bem. Junte o extrato de tomate, páprica, louro e tomilho. Despeje o caldo e o vinho. Quando ferver, coloque o frango por cima com fatias de limão e azeitonas. Cubra e asse por 50 minutos.',
            strYoutube: 'https://www.youtube.com/watch?v=emfm6TwsVhg'
        },
        {
            idMeal: '52956',
            strMeal: 'Canja de Galinha Oriental (Congee)',
            strCategory: 'Chicken',
            strArea: 'Chinesa',
            strMealThumb: 'https://www.themealdb.com/images/media/meals/1529446352.jpg',
            strIngredient1: 'Frango', strMeasure1: '250g',
            strIngredient2: 'Arroz', strMeasure2: '1/2 xícara',
            strIngredient3: 'Cebolinha', strMeasure3: '1 colher de sopa',
            strInstructions: '1. Marinar o frango com sal, pimenta branca e suco de gengibre. 2. Lave o arroz. 3. Ferva 8 xícaras de água e adicione o arroz. Abaixe o fogo e cozinhe por 20-25 minutos até formar um mingau. 4. Adicione o frango marinado e cozinhe por mais 10 minutos. 5. Finalize com cebolinha e gengibre.',
            strYoutube: 'https://www.youtube.com/watch?v=kqEfk801E94'
        },
        {
            idMeal: '52850',
            strMeal: 'Cuscuz de Frango Marroquino',
            strCategory: 'Chicken',
            strArea: 'Marroquina',
            strMealThumb: 'https://www.themealdb.com/images/media/meals/qxytrx1511304021.jpg',
            strIngredient1: 'Frango', strMeasure1: '200g em cubos',
            strIngredient2: 'Cuscuz', strMeasure2: '200g',
            strIngredient3: 'Grão-de-bico', strMeasure3: '220g',
            strIngredient4: 'Damascos Secos', strMeasure4: '10 unidades',
            strInstructions: 'Aqueça o azeite e refogue a cebola. Adicione o frango e frite por 7-10 minutos. Adicione o gengibre e a harissa. Junte os damascos, grão-de-bico e cuscuz. Despeje o caldo de frango quente e mexa uma vez. Cubra a panela e deixe descansar por 5 minutos até o cuscuz absorver o líquido. Solte com um garfo e salpique coentro.',
            strYoutube: 'https://www.youtube.com/watch?v=GZQGy9oscVk'
        },
        {
            idMeal: '52771',
            strMeal: 'Espaguete Carbonara',
            strCategory: 'Pasta',
            strArea: 'Italiana',
            strMealThumb: 'https://www.themealdb.com/images/media/meals/llcbn01574260722.jpg',
            strIngredient1: 'Espaguete', strMeasure1: '400g',
            strIngredient2: 'Bacon', strMeasure2: '150g',
            strIngredient3: 'Ovos', strMeasure3: '3',
            strIngredient4: 'Queijo Parmesão', strMeasure4: '100g',
            strInstructions: '1. Cozinhe o macarrão.\n2. Frite o bacon até dourar.\n3. Bata os ovos com o queijo ralado e pimenta.\n4. Escorra a massa e misture rapidamente com o bacon e a mistura de ovos (fora do fogo para não cozinhar demais).\n5. Sirva imediatamente.',
            strYoutube: 'https://www.youtube.com/watch?v=Tg6F9y7l1tE'
        },
        {
            idMeal: '52769',
            strMeal: 'Cordeiro Kapsalon (Döner com Fritas)',
            strCategory: 'Lamb',
            strArea: 'Holandesa',
            strMealThumb: 'images/kapsalon_cordeiro.png',
            strIngredient1: 'Batatas Fritas', strMeasure1: '250g',
            strIngredient2: 'Carne de Cordeiro (Döner)', strMeasure2: '500g',
            strIngredient3: 'Molho de Alho', strMeasure3: 'a gosto',
            strIngredient4: 'Molho Picante', strMeasure4: 'a gosto',
            strIngredient5: 'Alface', strMeasure5: '1 pé',
            strIngredient6: 'Tomate', strMeasure6: '1',
            strIngredient7: 'Pepino', strMeasure7: '1/3 de unidade',
            strIngredient8: 'Queijo Gouda', strMeasure8: '100g',
            strInstructions: '1. Corte a carne em tiras e frite por 6 minutos. 2. Frite as batatas até dourarem e coloque-as em um refratário. 3. Cubra as batatas com a carne de forma uniforme. 4. Adicione uma camada de queijo por cima e leve ao forno até derreter. 5. Pique o alface, tomate e pepino e coloque sobre o prato. 6. Sirva com molho de alho e molho picante.',
            strYoutube: 'https://www.youtube.com/watch?v=UIcuiU1kV8I'
        },
        {
            idMeal: '53265',
            strMeal: 'Costeletas de Cordeiro com Gengibre e Pimenta',
            strCategory: 'Lamb',
            strArea: 'Turca',
            strMealThumb: 'https://www.themealdb.com/images/media/meals/8xuvhj1763794991.jpg',
            strIngredient1: 'Alho', strMeasure1: '4 dentes esmagados',
            strIngredient2: 'Gengibre', strMeasure2: '1 colher de sopa',
            strIngredient3: 'Suco de Limão', strMeasure3: '1 colher de sopa',
            strIngredient4: 'Azeite', strMeasure4: '1 colher de sopa',
            strIngredient5: 'Pimenta em Pó', strMeasure5: '1/2 colher de chá',
            strIngredient6: 'Cominho', strMeasure6: '1 colher de chá',
            strIngredient7: 'Costeletas de Cordeiro', strMeasure7: '8 unidades',
            strInstructions: '1. Misture o alho, gengibre, suco de limão, azeite e especiarias em uma tigela. 2. Bata com um mixer até ficar homogêneo e use para marinar as costeletas por algumas horas ou durante a noite. 3. Aqueça a churrasqueira ou grelha e asse por 3 minutos de cada lado até ficarem cozidas, mas ainda rosadas e suculentas no centro.',
            strYoutube: 'https://www.youtube.com/watch?v=MNrNHToyvtI'
        },
        {
            idMeal: '53289',
            strMeal: 'Sopa de Cordeiro Argelina (Chorba Hamra)',
            strCategory: 'Lamb',
            strArea: 'Argelina',
            strMealThumb: 'https://www.themealdb.com/images/media/meals/p9tebp1764118792.jpg',
            strIngredient1: 'Freekeh (Trigo Verde)', strMeasure1: '1 xícara',
            strIngredient2: 'Cordeiro', strMeasure2: '350g',
            strIngredient3: 'Cebola', strMeasure3: '1 picada',
            strIngredient4: 'Pimenta-do-reino', strMeasure4: '1 colher de chá',
            strIngredient5: 'Páprica', strMeasure5: '1 colher de chá',
            strIngredient6: 'Canela em Pó', strMeasure6: '1 colher de chá',
            strIngredient7: 'Sal', strMeasure7: 'a gosto',
            strIngredient8: 'Celery (Aipo)', strMeasure8: '1 talo',
            strIngredient9: 'Grão-de-bico', strMeasure9: '400g',
            strIngredient10: 'Abobrinha', strMeasure10: '1 em cubos',
            strInstructions: '1. Hidrate o freekeh em água fria. 2. Refogue o cordeiro com cebola e especiarias por 15 min. 3. Adicione o grão-de-bico, abobrinha, cenoura e água até cobrir. 4. Cozinhe os tomates no vapor sobre a sopa até ficarem macios, amasse-os e descarte as cascas. 5. Adicione batata em cubos e cozinhe por 10 min. 6. Adicione o freekeh e cozinhe por mais 15 min até ficar macio.',
            strYoutube: 'https://www.youtube.com/watch?v=2z6IldJl_lQ'
        },
        {
            idMeal: '53253',
            strMeal: 'Cordeiro com Berinjela Imam Bayildi e Tzatziki',
            strCategory: 'Lamb',
            strArea: 'Turca',
            strMealThumb: 'https://www.themealdb.com/images/media/meals/ampz9v1763787134.jpg',
            strIngredient1: 'Berinjela', strMeasure1: '3 unidades',
            strIngredient2: 'Azeite', strMeasure2: '2 colheres de sopa',
            strIngredient3: 'Alho', strMeasure3: '2 dentes picados',
            strIngredient4: 'Costeletas de Cordeiro', strMeasure4: '12 unidades',
            strIngredient5: 'Iogurte Grego', strMeasure5: '150g',
            strIngredient6: 'Tomate', strMeasure6: '8',
            strIngredient7: 'Hortelã', strMeasure7: '2 colheres de sopa',
            strInstructions: '1. Asse as berinjelas cortadas ao meio por 20 min. 2. Refogue cebola, alho e canela; misture a polpa da berinjela e tomates picados. 3. Recheie as cascas de berinjela com essa mistura e asse por 30 min. 4. Prepare o tzatziki misturando iogurte, pepino e hortelã. 5. Tempere o cordeiro com sal e páprica e grelhe por 3 min de cada lado. Sirva tudo junto.',
            strYoutube: 'https://www.youtube.com/watch?v=k8ZMZtdu6Ac'
        },
        {
            idMeal: '53123',
            strMeal: 'Ensopado de Cordeiro Norueguês (Fårikål)',
            strCategory: 'Lamb',
            strArea: 'Norueguesa',
            strMealThumb: 'https://www.themealdb.com/images/media/meals/ttfxxn1762773067.jpg',
            strIngredient1: 'Cordeiro', strMeasure1: '1.4kg',
            strIngredient2: 'Repolho Branco', strMeasure2: '1 unidade',
            strIngredient3: 'Pimenta-do-reino em grãos', strMeasure3: '3 colheres de sopa',
            strIngredient4: 'Sal', strMeasure4: '3 colheres de chá',
            strIngredient5: 'Água', strMeasure5: '1 1/2 xícara',
            strIngredient6: 'Farinha de Trigo', strMeasure6: '5 colheres de sopa',
            strInstructions: '1. Corte o cordeiro em pedaços grandes e o repolho em fatias largas. 2. Em uma panela grande, alterne camadas de carne e repolho, polvilhando sal e grãos de pimenta entre cada camada. 3. Adicione água e leve à fervura. 4. Tampe e cozinhe em fogo baixo por 2 a 3 horas, até que a carne se solte do osso. 5. Sirva com batatas cozidas e salsa fresca.',
            strYoutube: 'https://www.youtube.com/shorts/2mMT71Knp8E'
        },
        {
            idMeal: '52915',
            strMeal: 'Omelete Francesa (Clássica)',
            strCategory: 'Miscellaneous',
            strArea: 'Francesa',
            strMealThumb: 'https://www.themealdb.com/images/media/meals/yvpuuy1511797244.jpg',
            strIngredient1: 'Ovos', strMeasure1: '3',
            strIngredient2: 'Manteiga', strMeasure2: '2 pedaços',
            strIngredient3: 'Queijo Parmesão', strMeasure3: '1 colher de chá',
            strIngredient4: 'Estragão', strMeasure4: '3 picados',
            strIngredient5: 'Salsa', strMeasure5: '1 colher de sopa picada',
            strIngredient6: 'Cebolinha', strMeasure6: '1 colher de sopa picada',
            strIngredient7: 'Queijo Gruyère', strMeasure7: '4 colheres de sopa',
            strInstructions: '1. Bata os ovos levemente. 2. Derreta a manteiga em uma frigideira antiaderente (não deixe dourar). 3. Adicione os ovos e mexa suavemente do centro para as bordas. 4. Adicione o queijo e as ervas. 5. Quando estiver quase pronta (úmida no topo), dobre e sirva imediatamente.',
            strYoutube: 'https://www.youtube.com/watch?v=qXPhVYpQLPA'
        },
        {
            idMeal: '52815',
            strMeal: 'Lentilhas Francesas com Alho e Tomilho',
            strCategory: 'Miscellaneous',
            strArea: 'Francesa',
            strMealThumb: 'https://www.themealdb.com/images/media/meals/vwwspt1487394060.jpg',
            strIngredient1: 'Azeite', strMeasure1: '3 colheres de sopa',
            strIngredient2: 'Cebola', strMeasure2: '1',
            strIngredient3: 'Alho', strMeasure3: '2 dentes',
            strIngredient4: 'Cenouras', strMeasure4: '1',
            strIngredient5: 'Lentilhas Francesas', strMeasure5: '2 1/4 xícaras',
            strIngredient6: 'Tomilho', strMeasure6: '1 colher de chá',
            strIngredient7: 'Louro', strMeasure7: '3 unidades',
            strIngredient8: 'Sal', strMeasure8: '1 colher de sopa',
            strIngredient9: 'Aipo', strMeasure9: '2 talos',
            strInstructions: '1. Refogue os vegetais no azeite por 5-10 min. 2. Adicione água, lentilhas, ervas e sal. 3. Deixe ferver e cozinhe em fogo brando por 20-25 min até que a água seja absorvida. 4. Escorra se necessário e sirva quente.',
            strYoutube: 'https://www.youtube.com/watch?v=CrlTS1mJQMA'
        },
        {
            idMeal: '53146',
            strMeal: 'Locro (Guisado Tradicional Argentino)',
            strCategory: 'Miscellaneous',
            strArea: 'Argentina',
            strMealThumb: 'https://www.themealdb.com/images/media/meals/5sgsob1763196284.jpg',
            strIngredient1: 'Milho Branco Seco', strMeasure1: '500g',
            strIngredient2: 'Feijão Branco Seco', strMeasure2: '200g',
            strIngredient3: 'Abóbora', strMeasure3: '300g',
            strIngredient4: 'Batatas', strMeasure4: '200g',
            strIngredient5: 'Carne Bovina', strMeasure5: '300g',
            strIngredient6: 'Carne de Porco', strMeasure6: '200g',
            strIngredient7: 'Chouriço', strMeasure7: '1 unidade',
            strIngredient8: 'Cebola', strMeasure8: '1 picada',
            strIngredient9: 'Páprica', strMeasure9: '1 colher de chá',
            strInstructions: '1. Deixe o milho e o feijão de molho na noite anterior. 2. Doure as carnes em uma panela grande. 3. Adicione cebolas e temperos. 4. Junte o milho, feijão, abóbora, batata e água até cobrir. 5. Cozinhe em fogo baixo por 2-3 horas até engrossar. Sirva bem quente.',
            strYoutube: 'https://www.youtube.com/watch?v=vX0KYKAkBTU'
        },
        {
            idMeal: '52907',
            strMeal: 'Confit de Pato (Especialidade Francesa)',
            strCategory: 'Miscellaneous',
            strArea: 'Francesa',
            strMealThumb: 'https://www.themealdb.com/images/media/meals/wvpvsu1511786158.jpg',
            strIngredient1: 'Sal Marinho', strMeasure1: 'a gosto',
            strIngredient2: 'Louro', strMeasure2: '4 unidades',
            strIngredient3: 'Alho', strMeasure3: '4 dentes',
            strIngredient4: 'Tomilho', strMeasure4: 'a gosto',
            strIngredient5: 'Coxas de Pato', strMeasure5: '4 unidades',
            strIngredient6: 'Vinho Branco', strMeasure6: '100ml',
            strInstructions: '1. Marine o pato com sal, alho e ervas na geladeira por uma noite. 2. Lave o pato e coloque em uma panela com o vinho. 3. Cozinhe em fogo baixíssimo por 2 horas até a carne ficar macia e submersa na própria gordura. 4. Para servir, leve ao forno a 220°C por 30-40 min até a pele ficar dourada e crocante.',
            strYoutube: 'https://www.youtube.com/watch?v=MHhLJqghY-o'
        },
        {
            idMeal: '53223',
            strMeal: 'Mutabbaq (Panqueca Árabe Recheada)',
            strCategory: 'Miscellaneous',
            strArea: 'Saudita',
            strMealThumb: 'https://www.themealdb.com/images/media/meals/i5o2b61763739053.jpg',
            strIngredient1: 'Carne Moída', strMeasure1: '500g',
            strIngredient2: 'Alho', strMeasure2: '1.5 colher de sopa picada',
            strIngredient3: 'Gengibre', strMeasure3: '1.5 colher de sopa picada',
            strIngredient4: 'Ovos', strMeasure4: '1',
            strIngredient5: 'Tomate', strMeasure5: '1 grande',
            strIngredient6: 'Cebolinha', strMeasure6: '4 unidades',
            strIngredient7: 'Massa Filo', strMeasure7: '12 folhas',
            strIngredient8: 'Manteiga Derretida', strMeasure8: '1 1/2 xícara',
            strInstructions: '1. Refogue o alho, gengibre e carne moída com temperos. 2. Deixe esfriar e misture com ovo, tomate e cebolinha picados. 3. Recheie as folhas de massa filo, dobre em formato de envelope e pincele manteiga. 4. Frite até dourar ou asse a 180°C por 10-15 min.',
            strYoutube: 'https://www.youtube.com/watch?v=xzu8XswXqcs'
        },
        {
            idMeal: '52844',
            strMeal: 'Lasanha Clássica à Bolonhesa',
            strCategory: 'Pasta',
            strArea: 'Italiana',
            strMealThumb: 'https://www.themealdb.com/images/media/meals/wtsvxx1511296896.jpg',
            strIngredient1: 'Carne Moída', strMeasure1: '500g',
            strIngredient2: 'Folhas de Lasanha', strMeasure2: '500g',
            strIngredient3: 'Tomate Picado', strMeasure3: '800g',
            strIngredient4: 'Queijo Muçarela', strMeasure4: '125g',
            strIngredient5: 'Queijo Parmesão', strMeasure5: '50g',
            strIngredient6: 'Alho', strMeasure6: '2 dentes picados',
            strIngredient7: 'Cebola', strMeasure7: '1 picada',
            strInstructions: '1. Prepare o ragu refogando bacon, cebola, aipo e cenoura. Adicione o alho e a carne moída, dourando bem. 2. Junte o purê de tomate e os tomates picados, cozinhando por 20 min. 3. Monte a lasanha alternando camadas de molho e massa. 4. Cubra com creme fraiche, muçarela e parmesão. 5. Asse a 200°C por 25-30 minutos até dourar.',
            strYoutube: 'https://www.youtube.com/watch?v=gfhfsBPt46s'
        },
        {
            idMeal: '53064',
            strMeal: 'Fettuccine Alfredo Cremoso',
            strCategory: 'Pasta',
            strArea: 'Italiana',
            strMealThumb: 'https://www.themealdb.com/images/media/meals/0jv5gx1661040802.jpg',
            strIngredient1: 'Fettuccine', strMeasure1: '450g',
            strIngredient2: 'Creme de Leite Fresco', strMeasure2: '1/2 xícara',
            strIngredient3: 'Manteiga', strMeasure3: '1/2 xícara',
            strIngredient4: 'Queijo Parmesão', strMeasure4: '1/2 xícara',
            strIngredient5: 'Salsa', strMeasure5: '2 colheres de sopa',
            strInstructions: '1. Cozinhe o macarrão em água fervente com sal. 2. Em uma frigideira grande, aqueça o creme de leite e a manteiga até derreter. 3. Adicione o parmesão, sal e pimenta-do-reino, mexendo até engrossar. 4. Junte o macarrão ao molho e misture bem. Sirva com salsa por cima.',
            strYoutube: 'https://www.youtube.com/watch?v=LPPcNPdq_j4'
        },
        {
            idMeal: '52839',
            strMeal: 'Linguine com Camarão, Pimenta e Tomate Cereja',
            strCategory: 'Pasta',
            strArea: 'Italiana',
            strMealThumb: 'https://www.themealdb.com/images/media/meals/usywpp1511189717.jpg',
            strIngredient1: 'Massa Linguine', strMeasure1: '280g',
            strIngredient2: 'Camarões Grandes', strMeasure2: '24 unidades',
            strIngredient3: 'Tomates Cereja', strMeasure3: '12 unidades',
            strIngredient4: 'Ervilhas Tortas', strMeasure4: '200g',
            strIngredient5: 'Pimenta Vermelha', strMeasure5: '1 grande',
            strIngredient6: 'Manjericão', strMeasure6: 'Um punhado',
            strInstructions: '1. Cozinhe o linguine conforme a embalagem, adicionando as ervilhas no último minuto. 2. Refogue alho e pimenta no azeite; adicione os camarões e cozinhe por 3 min até ficarem rosados. 3. Adicione os tomates cereja e cozinhe por mais 3 min. 4. Misture a massa e as ervilhas ao refogado, finalize com manjericão e sirva.',
            strYoutube: 'https://www.youtube.com/watch?v=SC17Mc70Db0'
        },
        {
            idMeal: '52837',
            strMeal: 'Espaguete à Puttanesca com Sardinha',
            strCategory: 'Pasta',
            strArea: 'Italiana',
            strMealThumb: 'https://www.themealdb.com/images/media/meals/vvtvtr1511180578.jpg',
            strIngredient1: 'Espaguete', strMeasure1: '300g',
            strIngredient2: 'Sardinhas (Pilchards)', strMeasure2: '425g',
            strIngredient3: 'Azeitonas Pretas', strMeasure3: '70g',
            strIngredient4: 'Purê de Tomate', strMeasure4: '1 colher de sopa',
            strIngredient5: 'Alho', strMeasure5: '2 dentes picados',
            strInstructions: '1. Cozinhe o espaguete em água e sal. 2. Refogue cebola, alho e pimenta no azeite até murchar. 3. Adicione o purê de tomate e as sardinhas com o molho da lata, quebrando o peixe levemente. 4. Junte as azeitonas e cozinhe por alguns minutos. 5. Misture a massa ao molho com um pouco da água do cozimento e sirva com parmesão.',
            strYoutube: 'https://www.youtube.com/watch?v=wqZzLAPmr9k'
        },
        {
            idMeal: '52829',
            strMeal: 'Sanduíche Grelhado de Macarrão com Queijo',
            strCategory: 'Pasta',
            strArea: 'Americana',
            strMealThumb: 'https://www.themealdb.com/images/media/meals/xutquv1505330523.jpg',
            strIngredient1: 'Macarrão Caracol (Macaroni)', strMeasure1: '230g',
            strIngredient2: 'Queijo Cheddar', strMeasure2: '8 fatias',
            strIngredient3: 'Queijo Monterey Jack', strMeasure3: '450g',
            strIngredient4: 'Leite Integral', strMeasure4: '1 1/2 xícara',
            strIngredient5: 'Creme de Leite Fresco', strMeasure5: '1 xícara',
            strInstructions: '1. Cozinhe o macarrão al dente. 2. Prepare um molho de queijo cremoso e misture ao macarrão; espalhe em uma assadeira e resfrie até firmar. 3. Corte o macarrão frio em quadrados. 4. Monte o sanduíche com pão, fatias de queijo e o quadrado de macarrão no meio. 5. Grelhe na manteiga até dourar e o queijo derreter completamente.',
            strYoutube: 'https://www.youtube.com/watch?v=PYq31xLj-DY'
        },
        {
            idMeal: '52885',
            strMeal: 'Bubble & Squeak (Refogado de Batata e Couve)',
            strCategory: 'Pork',
            strArea: 'Britânica',
            strMealThumb: 'images/bubble_and_squeak.png',
            strIngredient1: 'Manteiga', strMeasure1: '1 colher de sopa',
            strIngredient2: 'Bacon', strMeasure2: '4 fatias',
            strIngredient3: 'Cebola', strMeasure3: '1 fatiada finamente',
            strIngredient4: 'Dente de Alho', strMeasure4: '1 picado',
            strIngredient5: 'Couve-de-bruxelas', strMeasure5: '20 unidades',
            strIngredient6: 'Batatas', strMeasure6: '400g',
            strInstructions: '1. Derreta a manteiga em uma frigideira antiaderente e frite o bacon até dourar. 2. Adicione cebola e alho, seguidos pela couve fatiada. 3. Adicione as batatas cozidas e amassadas. 4. Pressione a mistura na base da panela e deixe dourar bem de ambos os lados até ficar crocante. 5. Corte em fatias e sirva.',
            strYoutube: 'https://www.youtube.com/watch?v=etbJ9ssgsWY'
        },
        {
            idMeal: '53242',
            strMeal: 'Pãezinhos Chineses de Porco BBQ (Baozi)',
            strCategory: 'Pork',
            strArea: 'Vietnamita',
            strMealThumb: 'https://www.themealdb.com/images/media/meals/tzsy461763769901.jpg',
            strIngredient1: 'Açúcar', strMeasure1: '85g',
            strIngredient2: 'Mistura para Pão Branco', strMeasure2: '500g',
            strIngredient3: 'Bacon', strMeasure3: '12 fatias',
            strIngredient4: 'Mel Limpo', strMeasure4: '3 colheres de sopa',
            strIngredient5: 'Molho de Soja', strMeasure5: '2 colheres de sopa',
            strIngredient6: 'Purê de Tomate', strMeasure6: '3 colheres de sopa',
            strInstructions: '1. Prepare a massa de pão com açúcar e água, deixe crescer até dobrar de tamanho. 2. Frite o bacon com gengibre e alho, adicione soja, mel e purê de tomate. 3. Divida a massa em 12 bolas, recheie com a mistura de porco e feche bem. 4. Deixe crescer por 30 min, pincele com ovo e asse a 200°C por 20 min até dourar.',
            strYoutube: 'https://www.youtube.com/watch?v=T3mBULRIcY8'
        },
        {
            idMeal: '53036',
            strMeal: 'Café da Manhã Irlandês com Boxty',
            strCategory: 'Pork',
            strArea: 'Irlandesa',
            strMealThumb: 'https://www.themealdb.com/images/media/meals/naqyel1608588563.jpg',
            strIngredient1: 'Batatas', strMeasure1: '4 unidades grandes',
            strIngredient2: 'Cebolinha', strMeasure2: '1 maço',
            strIngredient3: 'Farinha de Trigo', strMeasure3: '100g',
            strIngredient4: 'Bacon', strMeasure4: '12 fatias',
            strIngredient5: 'Ovos', strMeasure5: '6 unidades',
            strIngredient6: 'Tomates Cereja', strMeasure6: '6 unidades',
            strInstructions: '1. Rale metade das batatas e cozinhe a outra metade. Misture as batatas raladas (espremidas) com as cozidas amassadas, cebolinha e farinha. 2. Adicione clara de ovo batida e leite. 3. Frite colheradas da massa na manteiga até dourarem. 4. Sirva o boxty com bacon grelhado, ovos fritos e tomates refogados.',
            strYoutube: 'https://www.youtube.com/watch?v=80W0mCFDIP0'
        },
        {
            idMeal: '52995',
            strMeal: 'Sanduíche de Porco BBQ (Sloppy Joes)',
            strCategory: 'Pork',
            strArea: 'Americana',
            strMealThumb: 'https://www.themealdb.com/images/media/meals/atd5sh1583188467.jpg',
            strIngredient1: 'Carne de Porco', strMeasure1: '450g',
            strIngredient2: 'Molho Barbecue', strMeasure2: '1/2 xícara',
            strIngredient3: 'Cebola Roxa', strMeasure3: '1 unidade',
            strIngredient4: 'Pão de Hambúrguer', strMeasure4: '2 unidades',
            strIngredient5: 'Batata-doce', strMeasure5: '2 unidades',
            strIngredient6: 'Ketchup', strMeasure6: '3 colheres de sopa',
            strInstructions: '1. Prepare wedges de batata-doce e asse por 20-25 min. 2. Refogue cebola e alho, adicione a carne de porco e doure bem. 3. Misture o molho BBQ, ketchup, açúcar e suco de limão. 4. Adicione o molho à carne e cozinhe até engrossar. 5. Sirva no pão tostado com cebola em conserva e batata-doce lateral.',
            strYoutube: ''
        },
        {
            idMeal: '53190',
            strMeal: 'Nhoque Eslovaco com Queijo de Ovelha (Halušky)',
            strCategory: 'Pork',
            strArea: 'Eslovaca',
            strMealThumb: 'https://www.themealdb.com/images/media/meals/g33c901763365484.jpg',
            strIngredient1: 'Batatas', strMeasure1: '500g',
            strIngredient2: 'Farinha de Trigo', strMeasure2: '200g',
            strIngredient3: 'Ovos', strMeasure3: '1 unidade',
            strIngredient4: 'Queijo Bryndza (Ovelha)', strMeasure4: '250g',
            strIngredient5: 'Bacon', strMeasure5: '200g',
            strIngredient6: 'Cebolinha', strMeasure6: 'para decorar',
            strInstructions: '1. Prepare a massa ralando as batatas finamente e misturando com farinha e ovo. 2. Pressione a massa em água fervente (formando pequenos nhoques) e cozinhe até subirem à superfície. 3. Frite o bacon até ficar crocante. 4. Misture os nhoques cozidos com o queijo bryndza até ficar cremoso. 5. Sirva com o bacon crocante e sua gordura por cima.',
            strYoutube: 'https://www.youtube.com/shorts/IPF_VpH7FzI'
        },
        {
            idMeal: '52819',
            strMeal: 'Tacos de Peixe com Tempero Cajun',
            strCategory: 'Seafood',
            strArea: 'Mexicana',
            strMealThumb: 'https://www.themealdb.com/images/media/meals/uvuyxu1503067369.jpg',
            strIngredient1: 'Peixe Branco', strMeasure1: '4 filés',
            strIngredient2: 'Tempero Cajun', strMeasure2: '2 colheres de sopa',
            strIngredient3: 'Tortilha', strMeasure3: '8 unidades',
            strIngredient4: 'Abacate', strMeasure4: '1 fatiado',
            strIngredient5: 'Creme Azedo (Sour Cream)', strMeasure5: '1 pote',
            strInstructions: '1. Tempere o peixe com o tempero cajun e pimenta caiena. 2. Frite o peixe no óleo até dourar e cozinhar completamente (cerca de 10 min). 3. Aqueça as tortilhas rapidamente. 4. Monte os tacos com alface, abacate, cebolinha e o peixe em lascas. Finalize com um fio de molho cítrico e sirva.',
            strYoutube: 'https://www.youtube.com/watch?v=N4EdUt0Ou48'
        },
        {
            idMeal: '52802',
            strMeal: 'Torta de Peixe Britânica (Fish Pie)',
            strCategory: 'Seafood',
            strArea: 'Britânica',
            strMealThumb: 'https://www.themealdb.com/images/media/meals/ysxwuq1487323065.jpg',
            strIngredient1: 'Filés de Peixe Branco', strMeasure1: '800g',
            strIngredient2: 'Camarões Grandes', strMeasure2: '200g',
            strIngredient3: 'Batatas', strMeasure3: '900g',
            strIngredient4: 'Leite', strMeasure4: '600ml',
            strIngredient5: 'Queijo Gruyère', strMeasure5: '25g ralado',
            strInstructions: '1. Cozinhe as batatas e faça um purê. 2. Cozinhe o peixe no leite levemente, depois retire e separe em lascas. 3. Prepare um molho branco com o leite do cozimento, farinha e noz-moscada. 4. Misture o peixe, camarões e ervas no molho e coloque em um refratário. 5. Cubra com o purê, polvilhe queijo e asse por 35-40 min até dourar.',
            strYoutube: 'https://www.youtube.com/watch?v=2sX4fCgg-UI'
        },
        {
            idMeal: '52959',
            strMeal: 'Salmão Assado com Erva-doce e Tomate Cereja',
            strCategory: 'Seafood',
            strArea: 'Britânica',
            strMealThumb: 'https://www.themealdb.com/images/media/meals/1548772327.jpg',
            strIngredient1: 'Salmão', strMeasure1: '350g',
            strIngredient2: 'Erva-doce (Funchal)', strMeasure2: '2 médias',
            strIngredient3: 'Tomates Cereja', strMeasure3: '175g',
            strIngredient4: 'Azeitonas Pretas', strMeasure4: 'para servir',
            strInstructions: '1. Cozinhe a erva-doce em fatias por 10 min em água fervente. 2. Em um refratário, espalhe a erva-doce e os tomates, regue com azeite e asse por 10 min. 3. Acomode o salmão entre os vegetais, regue com suco de limão e asse por mais 15 min. 4. Finalize com salsa fresca e sirva.',
            strYoutube: 'https://www.youtube.com/watch?v=xvPR2Tfw5k0'
        },
        {
            idMeal: '53154',
            strMeal: 'Ensopado de Mariscos com Chouriço e Feijão',
            strCategory: 'Seafood',
            strArea: 'Espanhola',
            strMealThumb: 'https://www.themealdb.com/images/media/meals/92wbmf1763252334.jpg',
            strIngredient1: 'Mariscos (Ameijoas)', strMeasure1: '600g',
            strIngredient2: 'Chouriço', strMeasure2: '50g',
            strIngredient3: 'Feijão Manteiga', strMeasure3: '400g',
            strIngredient4: 'Caldo de Legumes', strMeasure4: '200ml',
            strIngredient5: 'Pão Italiano', strMeasure5: 'para servir',
            strInstructions: '1. Frite o chouriço até ficar crocante. 2. Adicione cebola, alho e salsa, refogando por mais alguns minutos. 3. Junte o caldo, tomates e feijões, cozinhando por 10 min. 4. Espalhe os mariscos por cima, tampe a panela e cozinhe por 2-4 min até que abram. 5. Sirva com pão crocante.',
            strYoutube: 'https://www.youtube.com/watch?v=IoRuT7TxDAo'
        },
        {
            idMeal: '52944',
            strMeal: 'Peixe Escovitch (Estilo Jamaicano)',
            strCategory: 'Seafood',
            strArea: 'Jamaicana',
            strMealThumb: 'https://www.themealdb.com/images/media/meals/1520084413.jpg',
            strIngredient1: 'Pargo Vermelho', strMeasure1: '900g',
            strIngredient2: 'Pimentão Vermelho', strMeasure2: '1/2 unidade',
            strIngredient3: 'Vinagre de Malte', strMeasure3: '3/4 de xícara',
            strIngredient4: 'Cenoura', strMeasure4: '1 picada',
            strIngredient5: 'Pimenta Scotch Bonnet', strMeasure5: '1 unidade',
            strInstructions: '1. Tempere o peixe com sal, pimenta e limão; frite até ficar crocante dos dois lados. 2. Em outra panela, refogue alho, gengibre, cebola, pimentões e cenoura. 3. Adicione vinagre, açúcar e pimenta, deixando reduzir levemente por alguns minutos. 4. Descarte as ervas aromáticas e sirva o molho por cima do peixe frito.',
            strYoutube: 'https://www.youtube.com/watch?v=nF6DOtGE6k8'
        },
        {
            idMeal: '53373',
            strMeal: 'Rolinhos Primavera na Airfryer',
            strCategory: 'Side',
            strArea: 'Chinesa',
            strMealThumb: 'https://www.themealdb.com/images/media/meals/grhn401765687086.jpg',
            strIngredient1: 'Azeite', strMeasure1: '1 colher de sopa',
            strIngredient2: 'Carne Suína Moída', strMeasure2: '450g',
            strIngredient3: 'Alho', strMeasure3: '1 dente amassado',
            strIngredient4: 'Gengibre', strMeasure4: '1 colher de sopa',
            strIngredient5: 'Cenoura', strMeasure5: '1 média',
            strIngredient6: 'Cebolinha', strMeasure6: '3 picadas',
            strIngredient7: 'Repolho', strMeasure7: '3 xícaras',
            strIngredient8: 'Molho de Soja', strMeasure8: '1 colher de sopa',
            strIngredient9: 'Massa de Rolinho Primavera', strMeasure9: '12 folhas',
            strInstructions: '1. Refogue a carne suína com alho e gengibre. 2. Adicione cenoura, cebolinha e repolho, cozinhando até murchar. 3. Tempere com molho de soja e vinagre de arroz. 4. Recheie as folhas de massa, enrole e pincele com óleo. 5. Asse na Airfryer a 180°C por 6-7 minutos de cada lado até dourar.',
            strYoutube: 'https://www.youtube.com/watch?v=XnA-wcVb4l0'
        },
        {
            idMeal: '53284',
            strMeal: 'Pão Berbere Argelino com Molho de Pimentão',
            strCategory: 'Side',
            strArea: 'Argelina',
            strMealThumb: 'https://www.themealdb.com/images/media/meals/se5vhk1764114880.jpg',
            strIngredient1: 'Pimentão Vermelho', strMeasure1: '2',
            strIngredient2: 'Tomate', strMeasure2: '4',
            strIngredient3: 'Azeite', strMeasure3: '1 colher de sopa',
            strIngredient4: 'Alho', strMeasure4: '4 dentes',
            strIngredient5: 'Pimenta Jalapeno', strMeasure5: '1 picada',
            strIngredient6: 'Semolina', strMeasure6: '900g',
            strInstructions: '1. Asse os pimentões e tomates até a pele escurecer, descasque e pique grosseiramente. 2. Refogue o alho e jalapeno no azeite, misture aos pimentões e tomates para o molho. 3. Para o pão: misture semolina, sal, azeite e água até formar uma massa. 4. Divida em bolas, abra discos finos e frite em frigideira quente com azeite até dourar. 5. Sirva o pão quente com o molho.',
            strYoutube: ''
        },
        {
            idMeal: '52914',
            strMeal: 'Batatas à Boulangère',
            strCategory: 'Side',
            strArea: 'Francesa',
            strMealThumb: 'https://www.themealdb.com/images/media/meals/qywups1511796761.jpg',
            strIngredient1: 'Cebola', strMeasure1: '2 picadas',
            strIngredient2: 'Tomilho', strMeasure2: 'Ramos frescos',
            strIngredient3: 'Azeite', strMeasure3: '2 colheres de sopa',
            strIngredient4: 'Batatas', strMeasure4: '1.5kg',
            strIngredient5: 'Caldo de Legumes', strMeasure5: '425g',
            strInstructions: '1. Aqueça o forno a 200°C. 2. Refogue as cebolas com tomilho no azeite até dourarem. 3. Em um refratário untado, alterne camadas de batatas fatiadas e o refogado de cebola. 4. Finalize com batatas, regue com o caldo de legumes e asse por 50-60 min até dourar e as batatas ficarem macias.',
            strYoutube: 'https://www.youtube.com/watch?v=gcXPruv1Mjg'
        },
        {
            idMeal: '52913',
            strMeal: 'Brie Envolto em Presunto e Brioche',
            strCategory: 'Side',
            strArea: 'Francesa',
            strMealThumb: 'https://www.themealdb.com/images/media/meals/qqpwsy1511796276.jpg',
            strIngredient1: 'Farinha de Trigo', strMeasure1: '375g',
            strIngredient2: 'Açúcar Refinado', strMeasure2: '50g',
            strIngredient3: 'Fermento Biológico', strMeasure3: '7g',
            strIngredient4: 'Leite', strMeasure4: '75g',
            strIngredient5: 'Ovos', strMeasure5: '3 grandes',
            strIngredient6: 'Manteiga', strMeasure6: '180g',
            strIngredient7: 'Queijo Brie', strMeasure7: '250g',
            strIngredient8: 'Presunto de Parma', strMeasure8: '8 fatias',
            strInstructions: '1. Prepare a massa de brioche misturando farinha, açúcar, fermento, leite e ovos. Incorpore a manteiga e deixe crescer na geladeira por 6h. 2. Envolva o queijo brie nas fatias de presunto. 3. Abra a massa, coloque o queijo no centro e feche como um pacote. 4. Pincele com ovo, deixe crescer por 1h e asse a 200°C por 22 min.',
            strYoutube: 'https://www.youtube.com/watch?v=FzNPPD8lbWg'
        },
        {
            idMeal: '53060',
            strMeal: 'Burek (Torta de Massa Filo com Carne)',
            strCategory: 'Side',
            strArea: 'Croata',
            strMealThumb: 'https://www.themealdb.com/images/media/meals/tkxquw1628771028.jpg',
            strIngredient1: 'Massa Filo', strMeasure1: '1 Pacote',
            strIngredient2: 'Carne Moída', strMeasure2: '150g',
            strIngredient3: 'Cebola', strMeasure3: '150g',
            strIngredient4: 'Óleo', strMeasure4: '40g',
            strIngredient5: 'Sal', strMeasure5: 'Pitada',
            strIngredient6: 'Pimenta', strMeasure6: 'Pitada',
            strInstructions: '1. Refogue a cebola e a carne moída, temperando com sal e pimenta. 2. Unte uma forma redonda e coloque uma folha de massa filo. 3. Cubra com um pouco do recheio e outra folha de massa bem untada com óleo. 4. Repita as camadas até acabar os ingredientes, finalizando com massa. 5. Asse a 200°C por 30 min, corte em quartos e sirva.',
            strYoutube: 'https://www.youtube.com/watch?v=YsJXZwE5pdY'
        },
        {
            idMeal: '52842',
            strMeal: 'Sopa de Brócolis e Queijo Stilton',
            strCategory: 'Starter',
            strArea: 'Britânica',
            strMealThumb: 'https://www.themealdb.com/images/media/meals/tvvxpv1511191952.jpg',
            strIngredient1: 'Óleo de Canola', strMeasure1: '2 colheres de sopa',
            strIngredient2: 'Cebola', strMeasure2: '1 picada',
            strIngredient3: 'Aipo', strMeasure3: '1 talo',
            strIngredient4: 'Alho-poró', strMeasure4: '1 fatiado',
            strIngredient5: 'Batatas', strMeasure5: '1 média',
            strIngredient6: 'Manteiga', strMeasure6: '1 pedaço',
            strIngredient7: 'Caldo de Legumes', strMeasure7: '1 litro',
            strIngredient8: 'Brócolis', strMeasure8: '1 cabeça picada',
            strIngredient9: 'Queijo Stilton', strMeasure9: '140g',
            strInstructions: '1. Refogue a cebola no óleo. Adicione aipo, alho-poró, batata e manteiga; cozinhe por 5 min. 2. Adicione o caldo e os talos de brócolis, cozinhando por 10-15 min. 3. Junte as flores de brócolis e cozinhe por mais 5 min. 4. Bata no liquidificador até ficar homogêneo. 5. Misture o queijo Stilton e sirva com pimenta-do-reino.',
            strYoutube: 'https://www.youtube.com/watch?v=_HgVLpmNxTY'
        },
        {
            idMeal: '52840',
            strMeal: 'Sopa de Vôngole (Clam Chowder)',
            strCategory: 'Starter',
            strArea: 'Americana',
            strMealThumb: 'https://www.themealdb.com/images/media/meals/rvtvuw1511190488.jpg',
            strIngredient1: 'Vôngoles', strMeasure1: '1.5kg',
            strIngredient2: 'Manteiga', strMeasure2: '50g',
            strIngredient3: 'Bacon', strMeasure3: '150g',
            strIngredient4: 'Cebola', strMeasure4: '1 picada',
            strIngredient5: 'Tomilho', strMeasure5: 'Ramos frescos',
            strIngredient6: 'Farinha de Trigo', strMeasure6: '1 colher de sopa',
            strIngredient7: 'Leite', strMeasure7: '150ml',
            strIngredient8: 'Creme de Leite Fresco', strMeasure8: '150ml',
            strIngredient9: 'Batatas', strMeasure9: '2 médias',
            strInstructions: '1. Cozinhe os vôngoles em água fervente por 2 min; reserve o caldo e a carne. 2. Frite o bacon na manteiga, adicione cebola e tomilho. 3. Junte a farinha e cozinhe por 2 min. 4. Adicione o caldo reservado, leite, creme e batatas; cozinhe por 10 min. 5. Retorne os vôngoles para aquecer e finalize com salsa.',
            strYoutube: 'https://www.youtube.com/watch?v=fEN_fm6kX6k'
        },
        {
            idMeal: '52779',
            strMeal: 'Torta de Cream Cheese e Tomate',
            strCategory: 'Starter',
            strArea: 'Americana',
            strMealThumb: 'https://www.themealdb.com/images/media/meals/wurrux1468416624.jpg',
            strIngredient1: 'Farinha de Trigo', strMeasure1: '250g',
            strIngredient2: 'Manteiga', strMeasure2: '125g',
            strIngredient3: 'Ovos', strMeasure3: '4',
            strIngredient4: 'Cream Cheese', strMeasure4: '300g',
            strIngredient5: 'Leite', strMeasure5: '100ml',
            strIngredient6: 'Queijo Parmesão', strMeasure6: '100g',
            strIngredient7: 'Tomates', strMeasure7: '350g',
            strIngredient8: 'Manjericão', strMeasure8: 'Para decorar',
            strInstructions: '1. Faça a massa com farinha, manteiga, 1 ovo e sal; refrigere. 2. Misture cream cheese, leite, 3 ovos e parmesão. 3. Asse a massa com o recheio a 175°C por 25 min. 4. Prepare uma marinada com azeite, vinagre e mel para os tomates fatiados. 5. Cubra a torta assada com os tomates marinados e manjericão.',
            strYoutube: 'https://www.youtube.com/watch?v=UhQPwO4uymo'
        },
        {
            idMeal: '52841',
            strMeal: 'Sopa de Tomate Cremosa',
            strCategory: 'Starter',
            strArea: 'Britânica',
            strMealThumb: 'https://www.themealdb.com/images/media/meals/stpuws1511191310.jpg',
            strIngredient1: 'Azeite', strMeasure1: '3 colheres de sopa',
            strIngredient2: 'Cebola', strMeasure2: '2 picadas',
            strIngredient3: 'Cenoura', strMeasure3: '300g',
            strIngredient4: 'Batatas', strMeasure4: '500g',
            strIngredient5: 'Extrato de Tomate', strMeasure5: '5 colheres de sopa',
            strIngredient6: 'Açúcar', strMeasure6: '2 colheres de sopa',
            strIngredient7: 'Vinagre Branco', strMeasure7: '2 colheres de sopa',
            strIngredient8: 'Tomates Picados', strMeasure8: '1.5kg',
            strIngredient9: 'Molho de Tomate (Passata)', strMeasure9: '500g',
            strInstructions: '1. Refogue cebola, aipo, cenoura e batata no azeite. 2. Adicione extrato, açúcar, vinagre, tomates e caldo de legumes. 3. Cozinhe por 15 min até os legumes ficarem macios. 4. Bata tudo até virar um creme liso. 5. Finalize com leite ou creme de leite ao servir.',
            strYoutube: 'https://www.youtube.com/watch?v=lBhwjjUiFk4'
        },
        {
            idMeal: '53169',
            strMeal: 'Ajo Blanco (Sopa Fria de Amêndoas)',
            strCategory: 'Starter',
            strArea: 'Espanhola',
            strMealThumb: 'https://www.themealdb.com/images/media/meals/5jdtie1763289302.jpg',
            strIngredient1: 'Pão Branco', strMeasure1: '150g',
            strIngredient2: 'Amêndoas', strMeasure2: '200g',
            strIngredient3: 'Azeite Extra Virgem', strMeasure3: '50ml',
            strIngredient4: 'Alho', strMeasure4: '1 dente',
            strIngredient5: 'Vinagre de Vinho Tinto', strMeasure5: '1 1/2 colher de sopa',
            strInstructions: '1. Deixe o pão de molho em 350ml de água por 10 min. 2. Bata o pão (com a água), amêndoas, alho, vinagre, azeite e sal no liquidificador até ficar bem liso. 3. Adicione mais 350ml de água gelada se necessário. 4. Refrigere por 1 hora antes de servir. Decore com uvas verdes ou melão.',
            strYoutube: 'https://www.youtube.com/watch?v=AS2mSRtWyW0'
        },
        {
            idMeal: '52942',
            strMeal: 'Paella de Erva-doce e Berinjela Assada',
            strCategory: 'Vegan',
            strArea: 'Espanhola',
            strMealThumb: 'https://www.themealdb.com/images/media/meals/1520081754.jpg',
            strIngredient1: 'Mini Berinjela', strMeasure1: '6 pequenas',
            strIngredient2: 'Erva-doce', strMeasure2: '4 pequenas',
            strIngredient3: 'Pimentão Vermelho', strMeasure3: '1 fatiado',
            strIngredient4: 'Abobrinha', strMeasure4: '1 média',
            strIngredient5: 'Cebola', strMeasure5: '1 picada',
            strIngredient6: 'Arroz para Paella', strMeasure6: '300g',
            strIngredient7: 'Açafrão', strMeasure7: 'Pitada',
            strIngredient8: 'Vinho Branco', strMeasure8: '200ml',
            strIngredient9: 'Caldo de Legumes', strMeasure9: '700ml',
            strInstructions: '1. Asse as berinjelas, erva-doce, pimentão e abobrinha com azeite por 20 min. 2. Refogue a cebola, adicione o arroz, açafrão e vinho. Cozinhe até reduzir. 3. Adicione o caldo e cozinhe por 10 min. 4. Misture os legumes assados e ervilhas, cozinhe por mais 10 min até o arroz ficar macio e formar uma crosta no fundo.',
            strYoutube: 'https://www.youtube.com/watch?v=H5SmjR-fxUs'
        },
        {
            idMeal: '53092',
            strMeal: 'Feijão Verde Sírio com Azeite (Fasoliyyeh)',
            strCategory: 'Vegan',
            strArea: 'Síria',
            strMealThumb: 'https://www.themealdb.com/images/media/meals/21yc5s1760524759.jpg',
            strIngredient1: 'Vagem', strMeasure1: '450g',
            strIngredient2: 'Azeite', strMeasure2: '1/4 xícara',
            strIngredient3: 'Alho', strMeasure3: '1 dente',
            strIngredient4: 'Coentro', strMeasure4: '1/4 xícara',
            strIngredient5: 'Sal', strMeasure5: 'Pitada',
            strInstructions: '1. Cozinhe as vagens com azeite e sal em fogo médio até ficarem macias e levemente douradas (estilo sírio). 2. Adicione alho e coentro, cozinhando até o coentro murchar. 3. Sirva como prato principal com pão sírio ou como acompanhamento.',
            strYoutube: 'https://www.youtube.com/watch?v=_EadiEPxQI0'
        },
        {
            idMeal: '53150',
            strMeal: 'Pimentões Padrón Tostados',
            strCategory: 'Vegan',
            strArea: 'Espanhola',
            strMealThumb: 'https://www.themealdb.com/images/media/meals/0ljvc51763248075.jpg',
            strIngredient1: 'Azeite', strMeasure1: '1 colher de sopa',
            strIngredient2: 'Pimentões Padrón', strMeasure2: '500g',
            strIngredient3: 'Sal Marinho', strMeasure3: 'A gosto',
            strInstructions: '1. Aqueça o azeite em uma frigideira ou use a Airfryer a 205°C. 2. Frite os pimentões por 5 min até a pele ficar tostada e murcha. 3. Tempere com sal marinho grosso e serva imediatamente como tapas.',
            strYoutube: 'https://www.youtube.com/watch?v=wD6NE3cMKBY'
        },
        {
            idMeal: '52775',
            strMeal: 'Lasanha Vegana de Lentilhas',
            strCategory: 'Vegan',
            strArea: 'Italiana',
            strMealThumb: 'https://www.themealdb.com/images/media/meals/rvxxuy1468312893.jpg',
            strIngredient1: 'Lentilhas Verdes/Vermelhas', strMeasure1: '1 xícara',
            strIngredient2: 'Cenoura', strMeasure2: '1',
            strIngredient3: 'Cebola', strMeasure3: '1',
            strIngredient4: 'Abobrinha', strMeasure4: '1 pequena',
            strIngredient5: 'Espinafre', strMeasure5: '150g',
            strIngredient6: 'Massa de Lasanha', strMeasure6: '10 folhas',
            strIngredient7: 'Manteiga Vegana', strMeasure7: '35g',
            strIngredient8: 'Farinha de Trigo', strMeasure8: '4 colheres de sopa',
            strIngredient9: 'Leite de Soja', strMeasure9: '300ml',
            strInstructions: '1. Cozinhe as lentilhas com cenoura, cebola e abobrinha picadas até ficarem macias (20 min). 2. Prepare o molho branco com manteiga vegana, farinha e leite de soja. 3. Monte a lasanha alternando camadas de molho, massa, mistura de lentilhas e espinafre. 4. Asse a 180°C por 25 min.',
            strYoutube: 'https://www.youtube.com/watch?v=VU8cXvlGbvc'
        },
        {
            idMeal: '52794',
            strMeal: 'Bolo de Chocolate Vegano',
            strCategory: 'Vegan',
            strArea: 'Americana',
            strMealThumb: 'https://www.themealdb.com/images/media/meals/qxutws1486978099.jpg',
            strIngredient1: 'Farinha com Fermento', strMeasure1: '1 1/4 xícara',
            strIngredient2: 'Açúcar de Coco', strMeasure2: '1/2 xícara',
            strIngredient3: 'Cacau em Pó', strMeasure3: '1/3 xícara',
            strIngredient4: 'Fermento em Pó', strMeasure4: '1 colher de chá',
            strIngredient5: 'Ovos de Linhaça (Linhaça + Água)', strMeasure5: '2',
            strIngredient6: 'Leite de Amêndoas', strMeasure6: '1/2 xícara',
            strIngredient7: 'Baunilha', strMeasure7: '1 colher de chá',
            strIngredient8: 'Água Fervente', strMeasure8: '1/2 xícara',
            strInstructions: '1. Misture todos os ingredientes secos. 2. Adicione os ovos de linhaça, leite de amêndoas e baunilha. 3. Incorpore a água fervente por último. 4. Asse em forno a 180°C por 45 min. Decore com chocolate vegano derretido.',
            strYoutube: 'https://www.youtube.com/watch?v=C3pAgB7pync'
        },
        {
            idMeal: '53158',
            strMeal: 'Patatas Bravas na Airfryer',
            strCategory: 'Vegetarian',
            strArea: 'Espanhola',
            strMealThumb: 'https://www.themealdb.com/images/media/meals/3m8yae1763257951.jpg',
            strIngredient1: 'Batatas', strMeasure1: '900g',
            strIngredient2: 'Azeite', strMeasure2: '3 colheres de sopa',
            strIngredient3: 'Cebola', strMeasure3: '1 picada',
            strIngredient4: 'Alho', strMeasure4: '1 dente',
            strIngredient5: 'Páprica', strMeasure5: '1 colher de sopa',
            strIngredient6: 'Extrato de Tomate', strMeasure6: '1 colher de sopa',
            strIngredient7: 'Tomates Pelados em Lata', strMeasure7: '225g',
            strIngredient8: 'Folhas de Manjericão', strMeasure8: 'Para servir',
            strInstructions: '1. Deixe as batatas de molho em água fervente por 30 min, escorra e seque. 2. Aqueça a Airfryer a 200°C. Misture as batatas com 1 colher de azeite, sal e pimenta. Asse por 20-30 min. 3. Refogue a cebola no restante do azeite, adicione alho e páprica. Junte o extrato e os tomates, cozinhando até engrossar. 4. Sirva as batatas cobertas com o molho e manjericão.',
            strYoutube: 'https://www.youtube.com/watch?v=kzLaw6PG2UY'
        },
        {
            idMeal: '53288',
            strMeal: 'Flafla Argelina (Salada de Pimentão)',
            strCategory: 'Vegetarian',
            strArea: 'Argelina',
            strMealThumb: 'https://www.themealdb.com/images/media/meals/tbj1bs1764118062.jpg',
            strIngredient1: 'Pimentão Verde', strMeasure1: '3',
            strIngredient2: 'Azeite', strMeasure2: '1 colher de sopa',
            strIngredient3: 'Cebola Roxa', strMeasure3: '1 colher de sopa picada',
            strIngredient4: 'Alho', strMeasure4: '1 dente',
            strIngredient5: 'Sal', strMeasure5: 'A gosto',
            strIngredient6: 'Pimenta', strMeasure6: 'A gosto',
            strIngredient7: 'Tomates Ameixa', strMeasure7: '1 em cubos',
            strInstructions: '1. Asse os pimentões inteiros a 230°C por 30-45 min até a pele ficar preta. Deixe esfriar, descasque e pique. 2. Refogue a cebola no azeite até amaciar. 3. Adicione alho, sal, pimenta, pimentões picados e o tomate. Cozinhe até o tomate amaciar e a mistura ficar uniforme (aprox. 5 min).',
            strYoutube: 'https://www.youtube.com/watch?v=JXrS1doDnNg'
        },
        {
            idMeal: '53278',
            strMeal: 'Berinjela Grelhada com Homus',
            strCategory: 'Vegetarian',
            strArea: 'Turca',
            strMealThumb: 'https://www.themealdb.com/images/media/meals/zub3s91764110535.jpg',
            strIngredient1: 'Berinjela', strMeasure1: '2',
            strIngredient2: 'Óleo Vegetal', strMeasure2: '2 colheres de sopa',
            strIngredient3: 'Pão', strMeasure3: '3 fatiadas finas',
            strIngredient4: 'Homus', strMeasure4: '300g',
            strIngredient5: 'Nozes', strMeasure5: '100g',
            strIngredient6: 'Salsinha', strMeasure6: '40g',
            strIngredient7: 'Tomates Cereja', strMeasure7: '200g',
            strIngredient8: 'Limão', strMeasure8: 'Suco de 1/2',
            strIngredient9: 'Azeite Extra Virgem', strMeasure9: 'Um pouco',
            strInstructions: '1. Grelhe fatias de berinjela untadas com óleo por 15 min. 2. Triture o pão em farinha de rosca e misture com óleo. 3. Espalhe homus nas berinjelas e passe na farinha de pão. Grelhe novamente por 3 min. 4. Sirva com uma salada de nozes, salsinha, tomate, limão e azeite.',
            strYoutube: 'https://www.youtube.com/watch?v=P5LD03XptB8'
        },
        {
            idMeal: '53267',
            strMeal: 'Salada de Cuscuz com Berinjela',
            strCategory: 'Vegetarian',
            strArea: 'Turca',
            strMealThumb: 'https://www.themealdb.com/images/media/meals/02s6gc1763799560.jpg',
            strIngredient1: 'Berinjela', strMeasure1: '1 fatiada',
            strIngredient2: 'Azeite', strMeasure2: '3 colheres de sopa',
            strIngredient3: 'Cuscuz', strMeasure3: '140g',
            strIngredient4: 'Caldo de Legumes', strMeasure4: '225g',
            strIngredient5: 'Tomates Cereja', strMeasure5: '200g',
            strIngredient6: 'Hortelã', strMeasure6: 'Punhado',
            strIngredient7: 'Queijo de Cabra', strMeasure7: '100g',
            strIngredient8: 'Limão', strMeasure8: 'Suco de 1/2',
            strInstructions: '1. Grelhe a berinjela fatiada com azeite por 15 min. 2. Hidrate o cuscuz no caldo quente por 10 min. 3. Misture tomates, hortelã, queijo de cabra e azeite. 4. Solte o cuscuz com um garfo e misture com as berinjelas, a mistura de tomate e suco de limão.',
            strYoutube: 'https://www.youtube.com/shorts/8ws2Ohy__CQ'
        },
        {
            idMeal: '53107',
            strMeal: 'Dip de Abacate com Batatas Novas',
            strCategory: 'Vegetarian',
            strArea: 'Australiana',
            strMealThumb: 'https://www.themealdb.com/images/media/meals/flrajf1762341295.jpg',
            strIngredient1: 'Abacate', strMeasure1: '3 Grandes',
            strIngredient2: 'Iogurte Natural', strMeasure2: '200g',
            strIngredient3: 'Limão', strMeasure3: 'Raspas e suco de 1',
            strIngredient4: 'Limão', strMeasure4: 'Suco de 1/2',
            strIngredient5: 'Batatas Novas', strMeasure5: '1.25kg',
            strIngredient6: 'Azeite', strMeasure6: '2 colheres de sopa',
            strIngredient7: 'Pimenta em Pó Picante', strMeasure7: '1 colher de chá',
            strIngredient8: 'Sementes de Cominho', strMeasure8: '1 colher de chá',
            strIngredient9: 'Tortilhas', strMeasure9: '200g',
            strInstructions: '1. Bata metade do abacate com iogurte, limão e temperos. Pique o restante e misture. 2. Cozinhe as batatas por 6 min, escorra e tempere com azeite, pimenta e cominho. 3. Asse as batatas a 200°C por 30 min. Sirva quente com o dip de abacate e tortilhas.',
            strYoutube: ''
        },
        {
            idMeal: '52965',
            strMeal: 'Batatas para Café da Manhã',
            strCategory: 'Breakfast',
            strArea: 'Canadense',
            strMealThumb: 'https://www.themealdb.com/images/media/meals/1550441882.jpg',
            strIngredient1: 'Batatas', strMeasure1: '3 Médias',
            strIngredient2: 'Azeite', strMeasure2: '1 colher de sopa',
            strIngredient3: 'Bacon', strMeasure3: '2 fatias',
            strIngredient4: 'Dente de Alho', strMeasure4: 'Picado',
            strIngredient5: 'Xarope de Bordo', strMeasure5: '1 colher de sopa',
            strIngredient6: 'Salsinha', strMeasure6: 'Decorar',
            strIngredient7: 'Sal', strMeasure7: 'Pitada',
            strIngredient8: 'Pimenta', strMeasure8: 'Pitada',
            strIngredient9: 'Pimenta da Jamaica', strMeasure9: 'A gosto',
            strInstructions: '1. Corte as batatas em cubos e cozinhe com azeite em uma frigideira por 10 min até dourar. 2. Adicione bacon picado e frite até ficar crocante. 3. Reduza o fogo, adicione alho picado e temperos. Cozinhe por 1 min. 4. Finalize com xarope de bordo para caramelizar levemente. Sirva com ovos.',
            strYoutube: 'https://www.youtube.com/watch?v=BoD0TIO9nE4'
        },
        {
            idMeal: '53379',
            strMeal: 'Mini Panquecas Holandesas (Poffertjes)',
            strCategory: 'Breakfast',
            strArea: 'Holandesa',
            strMealThumb: 'https://www.themealdb.com/images/media/meals/oaqz9f1766593912.jpg',
            strIngredient1: 'Farinha de Trigo', strMeasure1: '125g',
            strIngredient2: 'Farinha de Trigo Sarraceno', strMeasure2: '125g',
            strIngredient3: 'Ovos', strMeasure3: '2',
            strIngredient4: 'Manteiga', strMeasure4: '1 pedaço',
            strIngredient5: 'Leite', strMeasure5: '300ml',
            strIngredient6: 'Fermento Biológico', strMeasure6: '10g',
            strIngredient7: 'Bicarbonato de Sódio', strMeasure7: '1 colher de chá',
            strIngredient8: 'Manteiga', strMeasure8: 'Para servir',
            strIngredient9: 'Açúcar de Confeiteiro', strMeasure9: 'Para servir',
            strInstructions: '1. Misture o fermento com leite morno. 2. Combine as farinhas e adicione a mistura de fermento e ovos, batendo até obter uma massa lisa. Deixe descansar 45 min. 3. Aqueça a frigideira untada e coloque colheradas da massa. Vire quando dourar. 4. Sirva quente com manteiga e açúcar de confeiteiro.',
            strYoutube: 'https://www.youtube.com/watch?v=gK1b5gymAUY'
        },
        {
            idMeal: '52895',
            strMeal: 'Café da Manhã Inglês Completo',
            strCategory: 'Breakfast',
            strArea: 'Britânica',
            strMealThumb: 'https://www.themealdb.com/images/media/meals/utxryw1511721587.jpg',
            strIngredient1: 'Salsichas', strMeasure1: '2',
            strIngredient2: 'Bacon', strMeasure2: '3',
            strIngredient3: 'Cogumelos', strMeasure3: '2',
            strIngredient4: 'Tomates', strMeasure4: '2',
            strIngredient5: 'Salsicha de Sangue (Morcela)', strMeasure5: '1 fatia',
            strIngredient6: 'Ovos', strMeasure6: '2',
            strIngredient7: 'Pão', strMeasure7: '1 fatia',
            strInstructions: '1. Grelhe as salsichas por 15-20 min. 2. Frite o bacon até ficar crocante. 3. Grelhe cogumelos e tomates cortados. 4. Aqueça a morcela por 2 min. 5. Frite o pão na gordura do bacon ou manteiga até dourar. 6. Frite os ovos. 7. Sirva tudo quente em um prato com ketchup ou molho marrom.',
            strYoutube: 'https://www.youtube.com/watch?v=FXjYU2Ensck'
        },
        {
            idMeal: '52957',
            strMeal: 'Folhados de Cream Cheese e Frutas',
            strCategory: 'Breakfast',
            strArea: 'Americana',
            strMealThumb: 'https://www.themealdb.com/images/media/meals/1543774956.jpg',
            strIngredient1: 'Cream Cheese', strMeasure1: '35g',
            strIngredient2: 'Açúcar', strMeasure2: '1 1/4 xícara',
            strIngredient3: 'Extrato de Baunilha', strMeasure3: '1 colher de chá',
            strIngredient4: 'Massa Folhada', strMeasure4: '2 folhas',
            strIngredient5: 'Morangos', strMeasure5: 'A gosto',
            strIngredient6: 'Framboesas', strMeasure6: 'A gosto',
            strIngredient7: 'Amoras', strMeasure7: 'A gosto',
            strInstructions: '1. Misture cream cheese, açúcar e baunilha. 2. Corte a massa folhada em quadrados e faça cortes em L nas bordas, dobrando para formar uma borda elevada. 3. Recheie o centro com o creme e cubra com frutas. 4. Asse a 200°C por 15-20 min até dourar.',
            strYoutube: ''
        },
        {
            idMeal: '53118',
            strMeal: 'Mingau de Creme Azedo (Rømmegrøt)',
            strCategory: 'Breakfast',
            strArea: 'Norueguesa',
            strMealThumb: 'https://www.themealdb.com/images/media/meals/hyk47c1762772689.jpg',
            strIngredient1: 'Creme Azedo (Gordo)', strMeasure1: '2 xícaras',
            strIngredient2: 'Farinha de Trigo', strMeasure2: '3/4 xícara',
            strIngredient3: 'Leite', strMeasure3: '2 xícaras',
            strIngredient4: 'Sal', strMeasure4: '1 colher de chá',
            strIngredient5: 'Açúcar', strMeasure5: 'Polvilhar',
            strIngredient6: 'Canela', strMeasure6: 'Polvilhar',
            strIngredient7: 'Manteiga', strMeasure7: 'A gosto',
            strInstructions: '1. Cozinhe o creme azedo por 5 min. 2. Adicione metade da farinha e mexa vigorosamente. Deixe cozinhar até a gordura separar (reserve a gordura). 3. Adicione o restante da farinha e o leite aos poucos, mexendo para não empelotar. 4. Cozinhe por 5 min e adicione sal. 5. Sirva polvilhado com açúcar, canela e a gordura reservada (ou manteiga derretida).',
            strYoutube: 'https://www.youtube.com/watch?v=v4rIJOWXM3w'
        },
        {
            idMeal: '53354',
            strMeal: 'Bode ao Curry Jamaicano',
            strCategory: 'Goat',
            strArea: 'Jamaicana',
            strMealThumb: 'https://www.themealdb.com/images/media/meals/uc9qp11764796575.jpg',
            strIngredient1: 'Carne de Bode', strMeasure1: '1.3kg',
            strIngredient2: 'Curry Jamaicano em Pó', strMeasure2: '2 1/2 colheres de sopa',
            strIngredient3: 'Gengibre em Pó', strMeasure3: '1/2 colher de chá',
            strIngredient4: 'Tempero Variado (All-purpose)', strMeasure4: '1/2 colher de chá',
            strIngredient5: 'Pimenta da Jamaica', strMeasure5: '1/4 de colher de chá',
            strIngredient6: 'Cebola', strMeasure6: '1 picada',
            strIngredient7: 'Alho', strMeasure7: '6 dentes fatiados',
            strIngredient8: 'Tomilho', strMeasure8: '3 ramos',
            strIngredient9: 'Óleo', strMeasure9: '2 colheres de sopa',
            strIngredient10: 'Água', strMeasure10: '1 1/4 xícara',
            strIngredient11: 'Pimenta Scotch Bonnet', strMeasure11: '1 unidade',
            strIngredient12: 'Batata Russet', strMeasure12: '1 grande',
            strInstructions: '1. Lave a carne de bode com vinagre e água. 2. Tempere com curry, tempero variado, gengibre, pimenta da Jamaica, cebola, alho e tomilho. Marine por 4h. 3. Doure a carne em uma panela de pressão. Reserve. 4. Refogue alho e cebola com mais curry. 5. Volte a carne para a panela com água e cozinhe sob pressão por 40 min. 6. Adicione batatas e a pimenta Scotch Bonnet inteira. Cozinhe até as batatas amaciarem.',
            strYoutube: 'https://www.youtube.com/watch?v=SrX2KMsWbF4'
        },
        {
            idMeal: '52968',
            strMeal: 'Mbuzi Choma (Bode Assado Keniano)',
            strCategory: 'Goat',
            strArea: 'Queniana',
            strMealThumb: 'https://www.themealdb.com/images/media/meals/cuio7s1555492979.jpg',
            strIngredient1: 'Carne de Bode', strMeasure1: '1 kg',
            strIngredient2: 'Farinha de Milho', strMeasure2: '1 kg',
            strIngredient3: 'Tomates', strMeasure3: '2',
            strIngredient4: 'Sal', strMeasure4: 'Pitada',
            strIngredient5: 'Cebola', strMeasure5: '1',
            strIngredient6: 'Pimenta Verde', strMeasure6: '1',
            strIngredient7: 'Coentro', strMeasure7: '1 maço',
            strInstructions: '1. Assar a carne em fogo médio por 50 min, salgando ao virar. 2. Prepare o Ugali: Ferva água com sal e adicione a farinha de milho aos poucos, mexendo até engrossar bem (aprox. 10 min). 3. Para o Kachumbari: Misture tomates, cebola, pimenta e coentro picados em uma tigela. 4. Sirva a carne assada com o Ugali e a salada Kachumbari.',
            strYoutube: ''
        }
    ];

    const originTranslations = {
        'American': 'Americana',
        'British': 'Britânica',
        'Canadian': 'Canadense',
        'Chinese': 'Chinesa',
        'Dutch': 'Holandesa',
        'Egyptian': 'Egípcia',
        'French': 'Francesa',
        'Greek': 'Grega',
        'Indian': 'Indiana',
        'Irish': 'Irlandesa',
        'Italian': 'Italiana',
        'Jamaican': 'Jamaicana',
        'Japanese': 'Japonesa',
        'Kenyan': 'Queniana',
        'Malaysian': 'Malásia',
        'Mexican': 'Mexicana',
        'Moroccan': 'Marroquina',
        'Polish': 'Polonesa',
        'Portuguese': 'Portuguesa',
        'Russian': 'Russa',
        'Spanish': 'Espanhola',
        'Thai': 'Tailandesa',
        'Tunisian': 'Tunisiana',
        'Turkish': 'Turca',
        'Unknown': 'Desconhecida',
        'Vietnamese': 'Vietnamita',
        'Algerian': 'Argelina',
        'Argentinian': 'Argentina',
        'Venezuelan': 'Venezuelana'
    };

    function translateCategory(catName) {
        return categoryTranslations[catName] || catName;
    }

    function translateOrigin(origin) {
        if (!origin) return '';
        return originTranslations[origin] || origin;
    }

    function translateIngredient(name) {
        if (!name) return '';
        return ingredientTranslations[name] || name;
    }

    function translateMeasure(measure) {
        if (!measure) return '';
        let translated = measure.toLowerCase();
        for (const [eng, pt] of Object.entries(measureTranslations)) {
            translated = translated.replace(new RegExp(`\\b${eng}\\b`, 'gi'), pt);
        }
        return translated;
    }

    // ===== Inicialização =====
    init();

    async function init() {
        updateFavCount();
        await loadCategories();
        // Carregar receitas locais traduzidas em vez da API para a Home
        renderRecipes(localRecipes);
        recipesTitle.textContent = 'Receitas em Destaque (Seleção Especial)';
    }

    // ===== Funções de API =====

    /** Busca receitas por nome */
    async function searchRecipes(query) {
        // Tenta buscar no local primeiro
        const localResults = localRecipes.filter(r =>
            r.strMeal.toLowerCase().includes(query.toLowerCase()) ||
            translateCategory(r.strCategory).toLowerCase().includes(query.toLowerCase())
        );

        if (localResults.length > 0) return localResults;

        try {
            const res = await fetch(`${API_SEARCH}${encodeURIComponent(query)}`);
            const data = await res.json();
            return data.meals || [];
        } catch (err) {
            console.error('Erro ao buscar receitas:', err);
            return [];
        }
    }

    /** Busca uma receita completa por ID */
    async function getRecipeById(id) {
        // Verifica se é local primeiro (comparação flexível de ID)
        const local = localRecipes.find(r => String(r.idMeal).trim() === String(id).trim());
        if (local) return local;

        try {
            const res = await fetch(`${API_LOOKUP}${id}`);
            const data = await res.json();
            return data.meals ? data.meals[0] : null;
        } catch (err) {
            console.error('Erro ao buscar receita:', err);
            return null;
        }
    }

    /** Busca receitas aleatórias */
    async function getRandomRecipes(count = 8) {
        try {
            const promises = Array.from({ length: count }, () =>
                fetch(API_RANDOM).then(r => r.json())
            );
            const results = await Promise.all(promises);
            const seen = new Set();
            return results
                .map(r => r.meals?.[0])
                .filter(meal => {
                    if (!meal || seen.has(meal.idMeal)) return false;
                    seen.add(meal.idMeal);
                    return true;
                });
        } catch (err) {
            console.error('Erro ao buscar receitas aleatórias:', err);
            return [];
        }
    }

    /** Busca categorias disponíveis */
    async function fetchCategories() {
        try {
            const res = await fetch(API_CATEGORIES);
            const data = await res.json();
            return data.categories || [];
        } catch (err) {
            console.error('Erro ao buscar categorias:', err);
            return [];
        }
    }

    /** Busca receitas por categoria */
    async function filterByCategory(category) {
        try {
            const res = await fetch(`${API_FILTER}${encodeURIComponent(category)}`);
            const data = await res.json();
            return data.meals || [];
        } catch (err) {
            console.error('Erro ao filtrar por categoria:', err);
            return [];
        }
    }

    // ===== Renderização =====

    /** Carrega e renderiza categorias traduzidas */
    async function loadCategories() {
        const categories = await fetchCategories();
        if (catLoader) catLoader.remove();

        categories.forEach(cat => {
            const ptName = translateCategory(cat.strCategory);
            const chip = document.createElement('button');
            chip.className = 'category-chip';
            chip.dataset.category = cat.strCategory;
            chip.innerHTML = `
                <img src="${cat.strCategoryThumb}" alt="${ptName}" loading="lazy">
                <span>${ptName}</span>
            `;
            chip.addEventListener('click', () => handleCategoryClick(cat.strCategory, ptName));
            categoriesList.appendChild(chip);
        });
    }

    /** Carrega receitas em destaque (aleatórias da API se não quiser usar localRecipes) */
    async function loadFeaturedRecipes() {
        showLoading(true);
        const meals = await getRandomRecipes(8);
        showLoading(false);
        renderRecipes(meals);
        recipesTitle.textContent = 'Receitas em Destaque';
        resultsCount.textContent = '';
    }

    /** Renderiza array de receitas no grid */
    function renderRecipes(meals) {
        recipesGrid.innerHTML = '';
        emptyState.style.display = 'none';

        if (!meals || meals.length === 0) {
            emptyState.style.display = 'block';
            return;
        }

        meals.forEach((meal, i) => {
            // Prioriza versão local traduzida se existir para este ID (comparação flexível)
            const local = localRecipes.find(r => String(r.idMeal).trim() === String(meal.idMeal).trim());
            const mealToRender = local || meal;
            const card = createRecipeCard(mealToRender, i);
            recipesGrid.appendChild(card);
        });
    }

    /** Cria um card de receita com tradução */
    function createRecipeCard(meal, index) {
        const isFav = favorites.includes(meal.idMeal);
        const ptCategory = translateCategory(meal.strCategory);

        const card = document.createElement('article');
        card.className = 'recipe-card';
        card.style.animationDelay = `${index * 0.05}s`;
        card.style.animation = 'fadeUp 0.4s ease forwards';
        card.style.opacity = '0';

        card.innerHTML = `
            <div class="card-img-container">
                <img src="${meal.strMealThumb}" alt="${meal.strMeal}" loading="lazy">
                <button class="card-fav-btn ${isFav ? 'favorited' : ''}" data-id="${meal.idMeal}" aria-label="Favoritar">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="${isFav ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2">
                        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
                    </svg>
                </button>
                ${meal.strCategory ? `<span class="card-category">${ptCategory}</span>` : ''}
            </div>
            <div class="card-body">
                <h3 class="card-title">${meal.strMeal}</h3>
                <div class="card-meta">
                    ${meal.strArea ? `<span>🌍 ${translateOrigin(meal.strArea)}</span>` : ''}
                    ${meal.strCategory ? `<span>🏷️ ${ptCategory}</span>` : ''}
                </div>
            </div>
        `;

        card.addEventListener('click', (e) => {
            if (e.target.closest('.card-fav-btn')) return;
            openRecipeModal(meal.idMeal);
        });

        const favBtn = card.querySelector('.card-fav-btn');
        favBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            toggleFavorite(meal.idMeal, favBtn);
        });

        return card;
    }

    // ===== Modal de Detalhes =====

    /** Abre o modal com detalhes completos da receita */
    async function openRecipeModal(id) {
        modalOverlay.classList.add('show');
        recipeModal.classList.add('show');
        modalClose.classList.add('show');
        document.body.style.overflow = 'hidden';

        modalBody.innerHTML = `
            <div class="loading-state" style="min-height:50vh">
                <div class="spinner"></div>
                <p>Carregando receita...</p>
            </div>
        `;

        const meal = await getRecipeById(id);
        if (!meal) {
            modalBody.innerHTML = '<p style="padding:2rem;text-align:center">Erro ao carregar receita.</p>';
            return;
        }

        const ingredients = [];
        for (let i = 1; i <= 20; i++) {
            const name = meal[`strIngredient${i}`];
            const measure = meal[`strMeasure${i}`];
            if (name && name.trim()) {
                ingredients.push({
                    name: name.trim(),
                    measure: translateMeasure(measure?.trim() || '')
                });
            }
        }

        const isFav = favorites.includes(meal.idMeal);

        modalBody.innerHTML = `
            <img class="modal-hero-img" src="${meal.strMealThumb}" alt="${meal.strMeal}">
            <div class="modal-content-body">
                ${meal.strCategory ? `<span class="modal-category-badge">${translateCategory(meal.strCategory)}</span>` : ''}
                <h2 class="modal-title">${meal.strMeal}</h2>
                <p class="modal-origin">
                    ${meal.strArea ? `🌍 Origem: <strong>${translateOrigin(meal.strArea)}</strong>` : ''}
                    ${meal.strTags ? ` · 🏷️ ${meal.strTags.split(',').join(', ')}` : ''}
                </p>
                <h3 class="modal-section-title">🥘 Ingredientes</h3>
                <div class="ingredients-grid">
                    ${ingredients.map(ing => `
                        <div class="ingredient-item">
                            <img class="ingredient-thumb" src="${INGREDIENT_THUMB}${encodeURIComponent(ing.name)}-Small.png" alt="${translateIngredient(ing.name)}" loading="lazy"
                                 onerror="this.style.display='none'">
                            <span class="ingredient-name">${translateIngredient(ing.name)}</span>
                            <span class="ingredient-measure">${translateMeasure(ing.measure)}</span>
                        </div>
                    `).join('')}
                </div>
                <h3 class="modal-section-title">👨‍🍳 Modo de Preparo</h3>
                <div class="instructions-text">${meal.strInstructions}</div>
                <div style="display:flex; flex-wrap:wrap; gap:0.5rem;">
                    ${meal.strYoutube ? `
                        <a href="${meal.strYoutube}" target="_blank" rel="noopener" class="video-link">
                            ▶ Ver Vídeo
                        </a>
                    ` : ''}
                    <button class="modal-fav-btn ${isFav ? 'favorited' : ''}" data-id="${meal.idMeal}">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="${isFav ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2">
                            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
                        </svg>
                        ${isFav ? 'Remover dos Favoritos' : 'Adicionar aos Favoritos'}
                    </button>
                </div>
            </div>
        `;

        const modalFavBtn = modalBody.querySelector('.modal-fav-btn');
        if (modalFavBtn) {
            modalFavBtn.addEventListener('click', () => {
                toggleFavorite(meal.idMeal, modalFavBtn);
                const svg = modalFavBtn.querySelector('svg');
                if (modalFavBtn.classList.contains('favorited')) {
                    svg.setAttribute('fill', 'currentColor');
                    modalFavBtn.innerHTML = `${svg.outerHTML} Remover dos Favoritos`;
                } else {
                    svg.setAttribute('fill', 'none');
                    modalFavBtn.innerHTML = `${svg.outerHTML} Adicionar aos Favoritos`;
                }
            });
        }
    }

    function closeModal() {
        modalOverlay.classList.remove('show');
        recipeModal.classList.remove('show');
        modalClose.classList.remove('show');
        document.body.style.overflow = '';
    }

    modalClose.addEventListener('click', closeModal);
    modalOverlay.addEventListener('click', closeModal);
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closeModal();
    });

    // ===== Busca =====
    searchInput.addEventListener('input', () => {
        const query = searchInput.value.trim();
        searchClear.classList.toggle('show', query.length > 0);
        if (showingFavorites) {
            showingFavorites = false;
            favFilterBtn.classList.remove('active');
        }
        clearActiveCategory();
        clearTimeout(debounceTimer);
        if (query.length === 0) {
            renderRecipes(localRecipes);
            recipesTitle.textContent = 'Receitas em Destaque (Seleção Especial)';
            return;
        }
        if (query.length < 2) return;
        debounceTimer = setTimeout(async () => {
            showLoading(true);
            const meals = await searchRecipes(query);
            showLoading(false);
            renderRecipes(meals);
            recipesTitle.textContent = `Resultados para "${query}"`;
            resultsCount.textContent = `${meals.length} receita${meals.length !== 1 ? 's' : ''}`;
        }, 400);
    });

    searchClear.addEventListener('click', () => {
        searchInput.value = '';
        searchClear.classList.remove('show');
        renderRecipes(localRecipes);
    });

    // ===== Categorias =====
    async function handleCategoryClick(category, ptName) {
        searchInput.value = '';
        searchClear.classList.remove('show');
        if (showingFavorites) {
            showingFavorites = false;
            favFilterBtn.classList.remove('active');
        }
        if (activeCategory === category) {
            clearActiveCategory();
            renderRecipes(localRecipes);
            recipesTitle.textContent = 'Receitas em Destaque (Seleção Especial)';
            return;
        }
        activeCategory = category;
        document.querySelectorAll('.category-chip').forEach(c => {
            c.classList.toggle('active', c.dataset.category === category);
        });
        showLoading(true);
        const localMatches = localRecipes.filter(r => r.strCategory === category);
        let meals = [];
        if (localMatches.length >= 4) {
            meals = localMatches;
        } else {
            meals = await filterByCategory(category);
        }
        showLoading(false);
        renderRecipes(meals);
        recipesTitle.textContent = `Categoria: ${ptName}`;
        resultsCount.textContent = `${meals.length} receita${meals.length !== 1 ? 's' : ''}`;
    }

    function clearActiveCategory() {
        activeCategory = null;
        document.querySelectorAll('.category-chip').forEach(c => c.classList.remove('active'));
    }

    // ===== Favoritos =====
    function loadFavorites() {
        try {
            return JSON.parse(localStorage.getItem('recipe_favorites')) || [];
        } catch { return []; }
    }
    function saveFavorites() {
        localStorage.setItem('recipe_favorites', JSON.stringify(favorites));
    }
    function toggleFavorite(id, btnElement) {
        const index = favorites.indexOf(id);
        if (index > -1) {
            favorites.splice(index, 1);
            btnElement.classList.remove('favorited');
            const svg = btnElement.querySelector('svg');
            if (svg) svg.setAttribute('fill', 'none');
            showToast('Receita removida dos favoritos');
        } else {
            favorites.push(id);
            btnElement.classList.add('favorited');
            const svg = btnElement.querySelector('svg');
            if (svg) svg.setAttribute('fill', 'currentColor');
            showToast('Receita adicionada aos favoritos ❤️');
        }
        saveFavorites();
        updateFavCount();
        const gridBtn = recipesGrid.querySelector(`.card-fav-btn[data-id="${id}"]`);
        if (gridBtn && gridBtn !== btnElement) {
            gridBtn.classList.toggle('favorited', favorites.includes(id));
            const gSvg = gridBtn.querySelector('svg');
            if (gSvg) gSvg.setAttribute('fill', favorites.includes(id) ? 'currentColor' : 'none');
        }
        if (showingFavorites) showFavorites();
    }
    function updateFavCount() {
        favCount.textContent = favorites.length;
        favCount.classList.toggle('show', favorites.length > 0);
    }
    async function showFavorites() {
        showingFavorites = true;
        favFilterBtn.classList.add('active');
        clearActiveCategory();
        searchInput.value = '';
        searchClear.classList.remove('show');
        if (favorites.length === 0) {
            recipesGrid.innerHTML = '';
            recipesTitle.textContent = 'Meus Favoritos';
            resultsCount.textContent = '';
            emptyState.querySelector('h3').textContent = 'ainda não há nenhuma receita em seus favoritos';
            emptyState.querySelector('p').textContent = 'Adicione receitas aos favoritos clicando no coração ❤️';
            emptyState.style.display = 'block';
            return;
        }
        showLoading(true);
        const meals = await Promise.all(favorites.map(id => getRecipeById(id)));
        showLoading(false);
        renderRecipes(meals.filter(Boolean));
        recipesTitle.textContent = 'Meus Favoritos';
        resultsCount.textContent = `${meals.filter(Boolean).length} receita${meals.filter(Boolean).length !== 1 ? 's' : ''}`;
    }
    favFilterBtn.addEventListener('click', () => {
        if (showingFavorites) {
            showingFavorites = false;
            favFilterBtn.classList.remove('active');
            renderRecipes(localRecipes);
            recipesTitle.textContent = 'Receitas em Destaque (Seleção Especial)';
        } else {
            showFavorites();
        }
    });

    // ===== Utilitários =====
    function showLoading(show) {
        loadingState.style.display = show ? 'flex' : 'none';
        if (show) {
            recipesGrid.innerHTML = '';
            emptyState.style.display = 'none';
        }
    }
    function showToast(message) {
        toast.textContent = message;
        toast.classList.add('show');
        setTimeout(() => toast.classList.remove('show'), 3000);
    }

    console.log('🍳 Sabor & Arte — App de Receitas carregado com sucesso!');
});
