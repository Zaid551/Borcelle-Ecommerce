import { api_config } from "../Config/API"

const base_url = api_config.BASE_URL
const productPath = api_config.ENDPOINTS.PRODUCT
export const ProductService = { 
  getAllProducts: function(filters = {}) {
    const { page = 1, limit = 15, categoryId, minPrice, maxPrice, token, mine, search } = filters;
    
    const params = new URLSearchParams();
    params.append('page', page);
    params.append('per_page', limit);
    
    if (categoryId) params.append('category_id', categoryId);
    if (minPrice !== undefined) params.append('min_price',  Number(minPrice))
    if (maxPrice !== undefined) params.append('max_price',  Number(maxPrice))
    if (mine) params.append('mine', mine);
    if (search) params.append('search', search);
    let url = `${base_url}${productPath}?${params.toString()}`
    return fetch(url,{
      method: "GET",
      headers: {
        "Accept": "application/json",
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`, 
        "Accept-Language": "en"
      }
    }).then(res => this.handleResponse(res))
  },
  getProductById: function(id) {
    return fetch(`${base_url}${productPath}/${id}`)
    .then(res => this.handleResponse(res));
  },
  deleteProductById: function(id, token){
    return fetch(`${base_url}${productPath}/${id}`, {
      method: 'DELETE',
      headers: {
        'Accept': 'application/json',
        'Authorization': `Bearer ${token}`,
      }
    })
    .then(res => this.handleResponse(res))
  },
  addProduct: function(productData, token) {
    const formData = this.prepareFormData(productData);
    return this.sendProductRequest(`${base_url}${productPath}`, "POST", formData, token);
  },
  updateProduct: function(productId, productData, token) {
    const formData = this.prepareFormData(productData);
    formData.append('_method', 'PUT'); 
    return this.sendProductRequest(`${base_url}${productPath}/${productId}`, "POST", formData, token);
  },
  prepareFormData: function(data) {
    const formData = new FormData();
    formData.append('name', data.name);
    formData.append('description', data.description);
    formData.append('price', data.price);
    formData.append('category_id', data.category_id);
    
    if (data.image instanceof File) {
      formData.append('image', data.image);
    }
    return formData;
  },
  sendProductRequest: function(url, method, body, token) {
    return fetch(url, {
      method: method,
      headers: {
        'Accept': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: body
    })
    .then(res => this.handleResponse(res));
  },
  handleResponse: async function(res) {
    const data = await res.json();
    if(!res.ok){
      const errorMessage = data.message || data.error || data.detail || 'Something went wrong!';
      throw new Error(errorMessage);
    }
    return data;
  }
};