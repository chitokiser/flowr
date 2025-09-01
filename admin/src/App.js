import React, { useState, useEffect, useCallback } from 'react';
import { Container, AppBar, Toolbar, Typography, Box, CircularProgress } from '@mui/material';
import ProductList from './components/ProductList';
import ProductForm from './components/ProductForm';
import apiService from './apiService';

function App() {
  const [products, setProducts] = useState([]);
  const [currentProduct, setCurrentProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiService.getProducts();
      setProducts(data);
    } catch (err) {
      console.error("Failed to fetch products:", err);
      setError("Failed to load products. Please ensure the API server is running.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const handleProductSaved = () => {
    setCurrentProduct(null); // Clear form
    fetchProducts(); // Refresh list
  };

  const handleEdit = (product) => {
    setCurrentProduct(product);
  };

  return (
    <Box sx={{ flexGrow: 1 }}>
      <AppBar position="static">
        <Toolbar>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            Flower Travel Admin
          </Typography>
        </Toolbar>
      </AppBar>
      <Container sx={{ mt: 4 }}>
        <Typography variant="h4" gutterBottom>
          Product Management
        </Typography>

        <ProductForm currentProduct={currentProduct} onProductSaved={handleProductSaved} />

        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
            <CircularProgress />
          </Box>
        ) : error ? (
          <Typography color="error" sx={{ mt: 4 }}>{error}</Typography>
        ) : (
          <ProductList
            products={products}
            onEdit={handleEdit}
            refreshProducts={fetchProducts}
          />
        )}
      </Container>
    </Box>
  );
}

export default App;