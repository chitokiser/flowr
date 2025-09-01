import React, { useState, useEffect } from 'react';
import { TextField, Button, Box, Typography } from '@mui/material';
import apiService from '../apiService';

function ProductForm({ currentProduct, onProductSaved }) {
  const [product, setProduct] = useState({
    name: '',
    description: '',
    price: '',
    duration: '',
    imageUrl: '',
  });

  useEffect(() => {
    if (currentProduct) {
      setProduct(currentProduct);
    } else {
      setProduct({
        name: '',
        description: '',
        price: '',
        duration: '',
        imageUrl: '',
      });
    }
  }, [currentProduct]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setProduct((prevProduct) => ({
      ...prevProduct,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (product._id) {
        await apiService.updateProduct(product._id, product);
      } else {
        await apiService.createProduct(product);
      }
      onProductSaved(); // Callback to refresh list and clear form
    } catch (error) {
      console.error('Error saving product:', error);
      alert('Failed to save product.');
    }
  };

  return (
    <Box component="form" onSubmit={handleSubmit} sx={{ mt: 4, p: 3, border: '1px solid #ccc', borderRadius: '8px' }}>
      <Typography variant="h5" gutterBottom>
        {currentProduct ? 'Edit Product' : 'Add New Product'}
      </Typography>
      <TextField
        label="Name"
        name="name"
        value={product.name}
        onChange={handleChange}
        fullWidth
        margin="normal"
        required
      />
      <TextField
        label="Description"
        name="description"
        value={product.description}
        onChange={handleChange}
        fullWidth
        margin="normal"
        required
        multiline
        rows={3}
      />
      <TextField
        label="Price"
        name="price"
        value={product.price}
        onChange={handleChange}
        type="number"
        fullWidth
        margin="normal"
        required
      />
      <TextField
        label="Duration (e.g., 7 days)"
        name="duration"
        value={product.duration}
        onChange={handleChange}
        fullWidth
        margin="normal"
        required
      />
      <TextField
        label="Image URL"
        name="imageUrl"
        value={product.imageUrl}
        onChange={handleChange}
        fullWidth
        margin="normal"
        required
      />
      <Button type="submit" variant="contained" sx={{ mt: 2 }}>
        {currentProduct ? 'Update Product' : 'Add Product'}
      </Button>
    </Box>
  );
}

export default ProductForm;