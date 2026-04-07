export const APP_NAME = "FeastFleet";
export const APP_TAGLINE = "Restaurant-quality meals, delivered fast.";

export const ROUTES = {
  home: "/",
  restaurants: "/restaurants",
  search: "/search",
  offers: "/offers",
  login: "/login",
  signup: "/signup",
  cart: "/cart",
  checkout: "/checkout",
  orders: "/orders",
  profile: "/profile",
  favorites: "/favorites",
  addresses: "/addresses",
  restaurantDashboard: "/restaurant/dashboard",
  restaurantOrders: "/restaurant/orders",
  restaurantMenu: "/restaurant/menu",
  restaurantSettings: "/restaurant/settings",
  driverDashboard: "/driver/dashboard",
  driverDeliveries: "/driver/deliveries",
  admin: "/admin",
  adminUsers: "/admin/users",
  adminRestaurants: "/admin/restaurants",
  adminDrivers: "/admin/drivers",
  adminOrders: "/admin/orders",
} as const;

export type AppRoute = (typeof ROUTES)[keyof typeof ROUTES];

export const MAIN_NAV = [
  { href: ROUTES.restaurants, label: "Restaurants" },
  { href: ROUTES.favorites, label: "Favorites" },
  { href: ROUTES.search, label: "Search" },
  { href: ROUTES.offers, label: "Offers" },
] as const;
