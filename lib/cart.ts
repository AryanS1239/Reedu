export type CartItem = {
  id: string;
  title: string;
  price: number;
  image: string;
};

const KEY = "reedu-cart";

export function getCart(): CartItem[] {
  if (typeof window === "undefined") return [];
  return JSON.parse(localStorage.getItem(KEY) || "[]");
}

export function addToCart(item: CartItem) {
  const cart = getCart();
  const exists = cart.find((i) => i.id === item.id);

  if (!exists) {
    cart.push(item);
    localStorage.setItem(KEY, JSON.stringify(cart));

    // 🔔 notify UI
    window.dispatchEvent(new Event("cart-updated"));
  }
}


export function removeFromCart(id: string) {
  const cart = getCart().filter((i) => i.id !== id);
  localStorage.setItem(KEY, JSON.stringify(cart));
}

export function clearCart() {
  localStorage.removeItem(KEY);
}
