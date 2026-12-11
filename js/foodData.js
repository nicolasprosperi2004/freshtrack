/*
 * FreshTrack food database
 * ------------------------------------------------------------
 * Typical shelf life (in DAYS) for common grocery items, based on
 * USDA FoodKeeper guidance (https://www.foodsafety.gov/keep-food-safe/foodkeeper-app).
 * Values are practical estimates for items stored properly after purchase.
 *
 * Each row is:
 *   [ display name, category, keywords, fridge, pantry, freezer, default storage ]
 *
 * - keywords: words to look for on a receipt, separated by "|"
 * - a value of 0 means "not recommended" for that storage place
 * - default storage: "fridge", "pantry", or "freezer"
 *
 * Want to add a food? Copy any line, change the values, and save.
 */
(function () {
  const ROWS = [
    // ---------- Dairy & eggs ----------
    ["Milk", "Dairy", "milk|whole milk|skim milk|2% milk|1% milk", 7, 0, 90, "fridge"],
    ["Chocolate Milk", "Dairy", "chocolate milk|choc milk", 7, 0, 90, "fridge"],
    ["Almond Milk", "Dairy", "almond milk|almondmilk", 7, 0, 0, "fridge"],
    ["Oat Milk", "Dairy", "oat milk|oatmilk", 7, 0, 0, "fridge"],
    ["Soy Milk", "Dairy", "soy milk|soymilk", 7, 0, 0, "fridge"],
    ["Buttermilk", "Dairy", "buttermilk", 14, 0, 90, "fridge"],
    ["Heavy Cream", "Dairy", "heavy cream|whipping cream|heavy whipping", 10, 0, 120, "fridge"],
    ["Half and Half", "Dairy", "half and half|half & half|half n half", 7, 0, 120, "fridge"],
    ["Coffee Creamer", "Dairy", "creamer|coffee creamer", 14, 0, 0, "fridge"],
    ["Whipped Cream", "Dairy", "whipped cream|whipped topping|cool whip|reddi wip", 14, 0, 90, "fridge"],
    ["Sour Cream", "Dairy", "sour cream", 14, 0, 0, "fridge"],
    ["Yogurt", "Dairy", "yogurt|yoghurt", 14, 0, 60, "fridge"],
    ["Greek Yogurt", "Dairy", "greek yogurt|greek", 14, 0, 60, "fridge"],
    ["Cottage Cheese", "Dairy", "cottage cheese|cottage", 7, 0, 90, "fridge"],
    ["Cream Cheese", "Dairy", "cream cheese|philadelphia", 14, 0, 60, "fridge"],
    ["Butter", "Dairy", "butter", 60, 0, 270, "fridge"],
    ["Margarine", "Dairy", "margarine|i cant believe", 120, 0, 240, "fridge"],
    ["Eggs", "Dairy", "eggs|egg|large eggs|dozen eggs", 28, 0, 365, "fridge"],
    ["Cheddar Cheese", "Dairy", "cheddar|cheddar cheese|colby|monterey jack|pepper jack", 28, 0, 180, "fridge"],
    ["Shredded Cheese", "Dairy", "shredded cheese|shredded|mexican blend|fiesta blend", 30, 0, 120, "fridge"],
    ["Sliced Cheese", "Dairy", "sliced cheese|american cheese|cheese slices|swiss|provolone|kraft singles", 21, 0, 120, "fridge"],
    ["Cheese", "Dairy", "cheese", 21, 0, 120, "fridge"],
    ["Mozzarella", "Dairy", "mozzarella", 14, 0, 120, "fridge"],
    ["Parmesan", "Dairy", "parmesan|parmigiano|romano", 60, 0, 180, "fridge"],
    ["Feta Cheese", "Dairy", "feta", 14, 0, 30, "fridge"],
    ["Brie", "Dairy", "brie|camembert", 7, 0, 0, "fridge"],
    ["String Cheese", "Dairy", "string cheese|cheese sticks", 21, 0, 90, "fridge"],

    // ---------- Meat, poultry & seafood ----------
    ["Ground Beef", "Meat", "ground beef|hamburger meat|ground chuck|ground round|ground sirloin|lean beef", 2, 0, 120, "fridge"],
    ["Steak", "Meat", "steak|ribeye|rib eye|sirloin|t-bone|ny strip|strip steak|filet|flank|skirt|tenderloin|chuck eye", 4, 0, 180, "fridge"],
    ["Beef Roast", "Meat", "roast|chuck roast|pot roast|brisket", 4, 0, 180, "fridge"],
    ["Beef", "Meat", "beef|stew meat", 4, 0, 180, "fridge"],
    ["Pork Chops", "Meat", "pork chop|pork chops|chops", 4, 0, 180, "fridge"],
    ["Ground Pork", "Meat", "ground pork", 2, 0, 120, "fridge"],
    ["Pork", "Meat", "pork|pork loin|pork tenderloin|pork shoulder|ribs|spare ribs|baby back", 4, 0, 180, "fridge"],
    ["Chicken Breast", "Meat", "chicken breast|breast", 2, 0, 270, "fridge"],
    ["Chicken Thighs", "Meat", "chicken thigh|chicken thighs|thighs|drumsticks|chicken legs", 2, 0, 270, "fridge"],
    ["Chicken Wings", "Meat", "chicken wings|wings", 2, 0, 270, "fridge"],
    ["Whole Chicken", "Meat", "whole chicken|fryer|roaster", 2, 0, 365, "fridge"],
    ["Chicken", "Meat", "chicken|chkn", 2, 0, 270, "fridge"],
    ["Rotisserie Chicken", "Meat", "rotisserie|rotis", 4, 0, 120, "fridge"],
    ["Ground Turkey", "Meat", "ground turkey", 2, 0, 120, "fridge"],
    ["Turkey", "Meat", "turkey|turkey breast|turkey breast deli", 2, 0, 270, "fridge"],
    ["Bacon", "Meat", "bacon", 7, 0, 30, "fridge"],
    ["Sausage", "Meat", "sausage|bratwurst|brats|italian sausage|chorizo|kielbasa", 2, 0, 60, "fridge"],
    ["Hot Dogs", "Meat", "hot dogs|hot dog|franks|wieners|frankfurters", 14, 0, 60, "fridge"],
    ["Deli Meat", "Meat", "deli|lunch meat|lunchmeat|sliced turkey|sliced ham|bologna|roast beef|pastrami|oscar mayer", 5, 0, 60, "fridge"],
    ["Ham", "Meat", "ham|spiral ham", 7, 0, 60, "fridge"],
    ["Salami & Pepperoni", "Meat", "salami|pepperoni|prosciutto", 21, 0, 60, "fridge"],
    ["Lamb", "Meat", "lamb", 4, 0, 180, "fridge"],
    ["Salmon", "Seafood", "salmon", 2, 0, 90, "fridge"],
    ["Smoked Salmon", "Seafood", "smoked salmon|lox", 14, 0, 60, "fridge"],
    ["White Fish", "Seafood", "tilapia|cod|fish|catfish|pollock|haddock|halibut|mahi|swai|flounder|trout", 2, 0, 180, "fridge"],
    ["Shrimp", "Seafood", "shrimp|prawns", 2, 0, 180, "fridge"],
    ["Tofu", "Protein", "tofu", 7, 0, 150, "fridge"],

    // ---------- Fruit ----------
    ["Apples", "Fruit", "apple|apples|gala|fuji|honeycrisp|granny smith|red delicious|pink lady", 42, 21, 240, "fridge"],
    ["Bananas", "Fruit", "banana|bananas", 5, 5, 90, "pantry"],
    ["Oranges", "Fruit", "orange|oranges|navel|mandarin|mandarins|clementine|clementines|cuties|tangerine", 21, 10, 0, "fridge"],
    ["Lemons", "Fruit", "lemon|lemons", 21, 7, 120, "fridge"],
    ["Limes", "Fruit", "lime|limes", 21, 7, 120, "fridge"],
    ["Grapefruit", "Fruit", "grapefruit", 21, 7, 0, "fridge"],
    ["Grapes", "Fruit", "grapes|grape", 7, 0, 30, "fridge"],
    ["Strawberries", "Fruit", "strawberry|strawberries", 3, 0, 240, "fridge"],
    ["Blueberries", "Fruit", "blueberry|blueberries", 7, 0, 240, "fridge"],
    ["Raspberries", "Fruit", "raspberry|raspberries", 2, 0, 240, "fridge"],
    ["Blackberries", "Fruit", "blackberry|blackberries", 3, 0, 240, "fridge"],
    ["Cherries", "Fruit", "cherry|cherries", 5, 0, 180, "fridge"],
    ["Peaches", "Fruit", "peach|peaches|nectarine|nectarines|plum|plums", 4, 3, 240, "pantry"],
    ["Pears", "Fruit", "pear|pears|bartlett|anjou|bosc", 5, 4, 240, "pantry"],
    ["Avocados", "Fruit", "avocado|avocados|hass", 4, 4, 120, "pantry"],
    ["Pineapple", "Fruit", "pineapple", 4, 2, 180, "pantry"],
    ["Watermelon", "Fruit", "watermelon", 14, 7, 240, "pantry"],
    ["Cantaloupe", "Fruit", "cantaloupe|melon|honeydew", 7, 5, 240, "pantry"],
    ["Mango", "Fruit", "mango|mangos|mangoes", 7, 5, 240, "pantry"],
    ["Kiwi", "Fruit", "kiwi|kiwis", 7, 5, 0, "fridge"],
    ["Cut Fruit", "Fruit", "cut fruit|fruit cup|fruit tray|fruit salad|fruit bowl", 3, 0, 0, "fridge"],

    // ---------- Vegetables ----------
    ["Lettuce", "Vegetables", "lettuce|iceberg|romaine|butter lettuce|green leaf|red leaf", 7, 0, 0, "fridge"],
    ["Spinach", "Vegetables", "spinach", 5, 0, 300, "fridge"],
    ["Salad Mix", "Vegetables", "salad|spring mix|salad mix|mixed greens|arugula|caesar kit|salad kit", 5, 0, 0, "fridge"],
    ["Kale", "Vegetables", "kale|collard|collards|chard", 5, 0, 300, "fridge"],
    ["Broccoli", "Vegetables", "broccoli", 5, 0, 365, "fridge"],
    ["Cauliflower", "Vegetables", "cauliflower", 5, 0, 365, "fridge"],
    ["Carrots", "Vegetables", "carrot|carrots|baby carrots", 21, 0, 365, "fridge"],
    ["Celery", "Vegetables", "celery", 14, 0, 365, "fridge"],
    ["Cucumber", "Vegetables", "cucumber|cucumbers|cuke", 7, 0, 0, "fridge"],
    ["Bell Peppers", "Vegetables", "bell pepper|bell peppers|pepper|peppers|red pepper|green pepper", 7, 0, 240, "fridge"],
    ["Jalapeños", "Vegetables", "jalapeno|jalapenos|serrano|poblano", 7, 0, 240, "fridge"],
    ["Tomatoes", "Vegetables", "tomato|tomatoes|roma|cherry tomatoes|grape tomatoes", 4, 5, 60, "pantry"],
    ["Onions", "Vegetables", "onion|onions|yellow onion|red onion|white onion|sweet onion|shallot|shallots", 7, 30, 240, "pantry"],
    ["Green Onions", "Vegetables", "green onion|green onions|scallion|scallions", 7, 0, 0, "fridge"],
    ["Garlic", "Vegetables", "garlic", 0, 90, 0, "pantry"],
    ["Potatoes", "Vegetables", "potato|potatoes|russet|yukon|red potatoes", 0, 21, 0, "pantry"],
    ["Sweet Potatoes", "Vegetables", "sweet potato|sweet potatoes|yam|yams", 0, 21, 0, "pantry"],
    ["Mushrooms", "Vegetables", "mushroom|mushrooms|portobello|bella", 5, 0, 240, "fridge"],
    ["Zucchini", "Vegetables", "zucchini|squash|yellow squash", 5, 0, 240, "fridge"],
    ["Corn", "Vegetables", "corn|corn on the cob|sweet corn", 2, 0, 240, "fridge"],
    ["Green Beans", "Vegetables", "green beans|string beans|snap peas|snow peas", 5, 0, 240, "fridge"],
    ["Asparagus", "Vegetables", "asparagus", 4, 0, 240, "fridge"],
    ["Cabbage", "Vegetables", "cabbage|coleslaw|slaw", 14, 0, 240, "fridge"],
    ["Brussels Sprouts", "Vegetables", "brussels|brussel sprouts|brussels sprouts", 5, 0, 365, "fridge"],
    ["Fresh Herbs", "Vegetables", "cilantro|parsley|basil|mint|dill|herbs|rosemary|thyme", 7, 0, 0, "fridge"],
    ["Ginger", "Vegetables", "ginger", 21, 7, 180, "fridge"],

    // ---------- Deli & prepared ----------
    ["Hummus", "Deli", "hummus", 7, 0, 120, "fridge"],
    ["Salsa", "Deli", "salsa|pico de gallo|pico", 7, 0, 0, "fridge"],
    ["Guacamole", "Deli", "guacamole|guac", 3, 0, 90, "fridge"],
    ["Fresh Pasta", "Deli", "fresh pasta|ravioli|tortellini|gnocchi", 3, 0, 60, "fridge"],
    ["Sushi", "Deli", "sushi|california roll", 1, 0, 0, "fridge"],
    ["Prepared Meal", "Deli", "prepared|ready meal|deli salad|potato salad|macaroni salad|chicken salad", 3, 0, 0, "fridge"],
    ["Pizza Dough", "Deli", "pizza dough|dough", 5, 0, 90, "fridge"],
    ["Biscuit Dough", "Deli", "biscuits|crescent|cookie dough|pillsbury|grands", 14, 0, 60, "fridge"],
    ["Dips", "Deli", "dip|queso|spinach dip|french onion", 10, 0, 0, "fridge"],
    ["Pudding", "Deli", "pudding|jello|jell-o", 7, 0, 0, "fridge"],

    // ---------- Bakery ----------
    ["Bread", "Bakery", "bread|loaf|wheat bread|white bread|sourdough|rye|whole wheat|multigrain|brioche|wonder", 14, 5, 90, "pantry"],
    ["Bagels", "Bakery", "bagel|bagels", 14, 5, 90, "pantry"],
    ["Tortillas", "Bakery", "tortilla|tortillas|wraps|flour tortillas|corn tortillas", 30, 7, 180, "pantry"],
    ["Buns & Rolls", "Bakery", "buns|bun|rolls|hamburger buns|hot dog buns|dinner rolls|hawaiian rolls|kings hawaiian", 14, 5, 90, "pantry"],
    ["English Muffins", "Bakery", "english muffin|english muffins", 14, 5, 90, "pantry"],
    ["Muffins", "Bakery", "muffin|muffins", 7, 3, 90, "pantry"],
    ["Croissants", "Bakery", "croissant|croissants|pastry|danish", 7, 2, 60, "pantry"],
    ["Pita & Naan", "Bakery", "pita|naan|flatbread", 14, 5, 90, "pantry"],
    ["Cake", "Bakery", "cake|cupcake|cupcakes|cheesecake|pie", 5, 2, 90, "fridge"],
    ["Donuts", "Bakery", "donut|donuts|doughnut|doughnuts", 7, 2, 90, "pantry"],

    // ---------- Pantry staples ----------
    ["Pasta", "Pantry", "pasta|spaghetti|penne|macaroni|noodles|linguine|fettuccine|rotini|lasagna|elbow", 0, 365, 0, "pantry"],
    ["Mac & Cheese Box", "Pantry", "mac and cheese|mac & cheese|mac n cheese|kraft dinner", 0, 365, 0, "pantry"],
    ["Rice", "Pantry", "rice|jasmine|basmati|brown rice|white rice", 0, 730, 0, "pantry"],
    ["Cereal", "Pantry", "cereal|cheerios|flakes|frosted|granola|kix|chex|cinnamon toast|lucky charms|raisin bran", 0, 120, 0, "pantry"],
    ["Oatmeal", "Pantry", "oatmeal|oats|rolled oats|quaker", 0, 365, 0, "pantry"],
    ["Flour", "Pantry", "flour|all purpose|baking mix|bisquick|pancake mix", 0, 240, 0, "pantry"],
    ["Sugar", "Pantry", "sugar|brown sugar|powdered sugar", 0, 730, 0, "pantry"],
    ["Peanut Butter", "Pantry", "peanut butter|pb|almond butter|jif|skippy|nutella", 0, 180, 0, "pantry"],
    ["Jam & Jelly", "Pantry", "jelly|jam|preserves|smuckers", 180, 365, 0, "pantry"],
    ["Canned Soup", "Pantry", "soup|campbells|chicken noodle|broth|stock|chili", 0, 730, 0, "pantry"],
    ["Canned Beans", "Pantry", "beans|black beans|pinto|kidney|chickpeas|garbanzo|refried|baked beans", 0, 730, 0, "pantry"],
    ["Canned Vegetables", "Pantry", "canned|can corn|can green beans|canned vegetables|del monte|green giant", 0, 730, 0, "pantry"],
    ["Canned Tomatoes", "Pantry", "diced tomatoes|crushed tomatoes|tomato sauce|tomato paste|rotel", 0, 540, 0, "pantry"],
    ["Canned Tuna", "Pantry", "tuna|canned chicken|sardines|starkist", 0, 1095, 0, "pantry"],
    ["Pasta Sauce", "Pantry", "pasta sauce|marinara|spaghetti sauce|alfredo|ragu|prego|pesto", 5, 365, 0, "pantry"],
    ["Crackers", "Pantry", "crackers|cracker|ritz|cheez-it|cheez it|triscuit|goldfish|wheat thins|saltines", 0, 180, 0, "pantry"],
    ["Chips", "Pantry", "chips|doritos|lays|tostitos|pringles|cheetos|fritos|tortilla chips|pretzels", 0, 60, 0, "pantry"],
    ["Cookies", "Pantry", "cookies|cookie|oreo|oreos|chips ahoy", 0, 60, 90, "pantry"],
    ["Granola Bars", "Pantry", "granola bar|bars|protein bar|nature valley|clif|kind bar|fruit snacks", 0, 180, 0, "pantry"],
    ["Popcorn", "Pantry", "popcorn", 0, 365, 0, "pantry"],
    ["Nuts", "Pantry", "nuts|almonds|peanuts|cashews|walnuts|pecans|pistachios|trail mix|mixed nuts", 180, 120, 365, "pantry"],
    ["Dried Fruit", "Pantry", "raisins|dried fruit|craisins|dates|prunes", 180, 180, 365, "pantry"],
    ["Chocolate & Candy", "Pantry", "chocolate|candy|hersheys|m&m|m&ms|snickers|reeses|kit kat|gummy", 0, 180, 0, "pantry"],
    ["Honey", "Pantry", "honey", 0, 730, 0, "pantry"],
    ["Maple Syrup", "Pantry", "syrup|maple syrup|pancake syrup|aunt jemima|log cabin", 365, 365, 0, "pantry"],
    ["Cooking Oil", "Pantry", "oil|olive oil|vegetable oil|canola|coconut oil|cooking spray|pam", 0, 540, 0, "pantry"],
    ["Vinegar", "Pantry", "vinegar", 0, 730, 0, "pantry"],
    ["Spices", "Pantry", "spice|seasoning|salt|black pepper|cinnamon|paprika|cumin|garlic powder|oregano", 0, 730, 0, "pantry"],
    ["Coffee", "Pantry", "coffee|folgers|starbucks|maxwell|k-cup|kcup|k cups|espresso", 0, 150, 0, "pantry"],
    ["Tea", "Pantry", "tea|tea bags|lipton", 0, 540, 0, "pantry"],
    ["Pickles", "Pantry", "pickle|pickles|relish", 90, 365, 0, "pantry"],
    ["Olives", "Pantry", "olives|olive", 21, 365, 0, "pantry"],
    ["Baking Supplies", "Pantry", "baking soda|baking powder|yeast|vanilla extract|chocolate chips|cake mix|brownie mix", 0, 365, 0, "pantry"],

    // ---------- Condiments ----------
    ["Ketchup", "Condiments", "ketchup|catsup|heinz", 180, 365, 0, "pantry"],
    ["Mustard", "Condiments", "mustard|french's|dijon", 365, 365, 0, "pantry"],
    ["Mayonnaise", "Condiments", "mayo|mayonnaise|hellmanns|miracle whip|duke's", 60, 0, 0, "fridge"],
    ["Salad Dressing", "Condiments", "dressing|ranch|italian dressing|vinaigrette|caesar|blue cheese|thousand island", 60, 0, 0, "fridge"],
    ["BBQ & Hot Sauce", "Condiments", "bbq sauce|barbecue|hot sauce|sriracha|tabasco|buffalo|steak sauce|a1|worcestershire|teriyaki", 180, 365, 0, "pantry"],
    ["Soy Sauce", "Condiments", "soy sauce|soy", 730, 730, 0, "pantry"],

    // ---------- Frozen ----------
    ["Frozen Pizza", "Frozen", "frozen pizza|digiorno|totinos|red baron|tombstone|pizza", 0, 0, 180, "freezer"],
    ["Ice Cream", "Frozen", "ice cream|icecream|gelato|sherbet|frozen yogurt|popsicle|popsicles|ice pops|blue bell|ben & jerry|haagen", 0, 0, 60, "freezer"],
    ["Frozen Vegetables", "Frozen", "frozen vegetables|frozen veg|frozen peas|frozen corn|frozen broccoli|mixed vegetables|steamfresh|birds eye|frozen mixed", 0, 0, 240, "freezer"],
    ["Frozen Fruit", "Frozen", "frozen fruit|frozen berries|frozen strawberries|frozen mango", 0, 0, 240, "freezer"],
    ["Frozen Waffles", "Frozen", "waffles|eggo|frozen pancakes", 0, 0, 60, "freezer"],
    ["Frozen Meals", "Frozen", "frozen meal|frozen dinner|lean cuisine|stouffers|hungry man|marie callender|banquet|burrito|burritos|lasagna frozen|pot pie", 0, 0, 90, "freezer"],
    ["Chicken Nuggets", "Frozen", "nuggets|chicken nuggets|tenders|chicken tenders|chicken strips|tyson|popcorn chicken", 0, 0, 90, "freezer"],
    ["French Fries", "Frozen", "french fries|fries|tater tots|tots|hash browns|ore-ida|ore ida", 0, 0, 240, "freezer"],
    ["Frozen Fish", "Frozen", "fish sticks|frozen fish|frozen shrimp|fish fillets", 0, 0, 180, "freezer"],
    ["Ice", "Frozen", "ice bag|bag of ice|ice", 0, 0, 365, "freezer"],

    // ---------- Drinks ----------
    ["Orange Juice", "Drinks", "orange juice|oj|tropicana|simply orange|minute maid", 7, 0, 90, "fridge"],
    ["Juice", "Drinks", "juice|apple juice|cranberry|grape juice|lemonade|capri sun|juice box", 7, 0, 90, "fridge"],
    ["Soda", "Drinks", "soda|coke|coca cola|pepsi|sprite|dr pepper|mountain dew|root beer|ginger ale|pop|fanta", 0, 270, 0, "pantry"],
    ["Sparkling Water", "Drinks", "sparkling|seltzer|lacroix|la croix|bubly|topo chico|club soda|tonic", 0, 365, 0, "pantry"],
    ["Bottled Water", "Drinks", "water|bottled water|spring water|purified|ozarka|dasani|aquafina|smartwater|fiji", 0, 365, 0, "pantry"],
    ["Sports & Energy Drinks", "Drinks", "gatorade|powerade|red bull|monster|energy drink|celsius|bodyarmor|electrolit", 0, 270, 0, "pantry"],
    ["Iced Tea & Cold Brew", "Drinks", "iced tea|sweet tea|cold brew|arizona|gold peak|pure leaf", 10, 0, 0, "fridge"],
    ["Kombucha", "Drinks", "kombucha", 30, 0, 0, "fridge"],
    ["Beer", "Drinks", "beer|lager|ipa|ale|bud light|michelob|coors|miller|modelo|corona|shiner|seltzer hard|white claw", 120, 120, 0, "fridge"],
    ["Wine", "Drinks", "wine|merlot|cabernet|chardonnay|pinot|rose|moscato|sauvignon", 0, 365, 0, "pantry"]
  ];

  const FOODS = ROWS.map(function (r, i) {
    return {
      id: i,
      name: r[0],
      category: r[1],
      keywords: r[2].split("|").map(function (k) { return k.trim().toLowerCase(); }),
      fridge: r[3],
      pantry: r[4],
      freezer: r[5],
      storage: r[6]
    };
  });

  // Used when we can't recognize a food.
  const DEFAULT_FOOD = {
    id: -1, name: "Other", category: "Other", keywords: [],
    fridge: 7, pantry: 30, freezer: 90, storage: "fridge"
  };

  window.FreshTrackFoods = { FOODS: FOODS, DEFAULT_FOOD: DEFAULT_FOOD };
})();
