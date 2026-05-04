const productsEl = document.getElementById('products');
const refreshBtn = document.getElementById('refreshBtn');

async function loadProducts() {
  productsEl.textContent = 'Loading products...';

  try {
    const response = await fetch('/api/products');
    const products = await response.json();

    if (!Array.isArray(products)) {
      productsEl.textContent = 'Failed to load products.';
      return;
    }

    productsEl.innerHTML = products
      .map(
        (product) => `
      <article class="product-card">
        <h2>${product.name}</h2>
        <p>${product.description}</p>
        <strong>$${product.price.toFixed(2)}</strong>
      </article>
    `
      )
      .join('');
  } catch (error) {
    productsEl.textContent = 'Unable to fetch products. Please run the backend.';
  }
}

refreshBtn.addEventListener('click', loadProducts);
loadProducts();
