const axios = require('axios');

const API_URL = 'http://localhost:3001/api';

async function testAPIs() {
  console.log('🧪 Testing Warehouse Management APIs...\n');
  
  try {
    const getData = (res) => Array.isArray(res.data) ? res.data : res.data.data;

    console.log('1. Testing GET /api/roles');
    const rolesRes = await axios.get(`${API_URL}/roles`);
    const roles = getData(rolesRes);
    console.log(`✅ Found ${roles.length} roles:`, roles.map(r => r.role_name).join(', '));
    
    console.log('\n2. Testing GET /api/users');
    const usersRes = await axios.get(`${API_URL}/users`);
    const users = getData(usersRes);
    console.log(`✅ Found ${users.length} users:`, users.map(u => u.username).join(', '));
    
    console.log('\n3. Testing GET /api/suppliers');
    const suppliersRes = await axios.get(`${API_URL}/suppliers`);
    const suppliers = getData(suppliersRes);
    console.log(`✅ Found ${suppliers.length} suppliers:`, suppliers.map(s => s.supplier_name).join(', '));
    
    console.log('\n4. Testing GET /api/customers');
    const customersRes = await axios.get(`${API_URL}/customers`);
    const customers = getData(customersRes);
    console.log(`✅ Found ${customers.length} customers:`, customers.map(c => c.customer_name).join(', '));
    
    console.log('\n5. Testing GET /api/products');
    const productsRes = await axios.get(`${API_URL}/products`);
    const products = getData(productsRes);
    console.log(`✅ Found ${products.length} products:`, products.map(p => p.product_name).join(', '));
    
    console.log('\n6. Testing GET /api/inventory');
    const inventoryRes = await axios.get(`${API_URL}/inventory`);
    const inventory = getData(inventoryRes);
    console.log(`✅ Found ${inventory.length} inventory records`);
    inventory.slice(0, 5).forEach(inv => {
      console.log(`   - ${inv.product.product_name}: ${inv.quantity} ${inv.product.unit_name}`);
    });
    
    console.log('\n7. Testing POST /api/customers');
    const newCustomer = {
      customer_name: 'ร้านทดสอบ API Pagination',
      phone: '099-999-9999',
      email: `test${Date.now()}@api.com`,
      address: 'ที่อยู่ทดสอบ'
    };
    const createCustomerRes = await axios.post(`${API_URL}/customers`, newCustomer);
    console.log('✅ Created new customer:', createCustomerRes.data.customer_name);
    const createdCustomer = createCustomerRes.data;
    
    console.log('\n8. Testing POST /api/products');
    const newProduct = {
      product_name: 'สินค้าทดสอบ Pagination',
      unit_name: 'ชิ้น',
      price_buy: 50,
      price_sell: 100,
      supplier_id: suppliers[0].id,
      sku: `TEST-${Date.now()}`
    };
    const createProductRes = await axios.post(`${API_URL}/products`, newProduct);
    console.log('✅ Created new product:', createProductRes.data.product_name);
    const createdProduct = createProductRes.data;
    
    console.log('\n9. Testing POST /api/inventory');
    const newInventory = {
      product_id: createdProduct.id,
      quantity: 50,
      location: 'main'
    };
    const createInventoryRes = await axios.post(`${API_URL}/inventory`, newInventory);
    console.log('✅ Created inventory:', createInventoryRes.data.quantity, 'units');
    
    console.log('\n10. Testing POST /api/sales-orders');
    const newSalesOrder = {
      customer_id: createdCustomer.id,
      user_id: users[0].id,
      orderDetails: [
        {
          product_id: products[0].id,
          qty: 2
        }
      ]
    };
    const createSalesOrderRes = await axios.post(`${API_URL}/sales-orders`, newSalesOrder);
    console.log('✅ Created sales order:', createSalesOrderRes.data.order_number);
    console.log('   Total amount:', createSalesOrderRes.data.total_amount, 'THB');
    
    console.log('\n11. Testing GET /api/purchase-orders');
    const purchaseOrdersRes = await axios.get(`${API_URL}/purchase-orders`);
    const purchaseOrders = getData(purchaseOrdersRes);
    console.log(`✅ Found ${purchaseOrders.length} purchase orders`);
    
    console.log('\n12. Testing GET /api/sales-orders');
    const salesOrdersRes = await axios.get(`${API_URL}/sales-orders`);
    const salesOrders = getData(salesOrdersRes);
    console.log(`✅ Found ${salesOrders.length} sales orders`);

    console.log('\n13. Testing GET /api/health');
    const healthRes = await axios.get(`${API_URL}/health`);
    console.log('✅ Health check:', healthRes.data.status);

    console.log('\n✨ All API tests passed successfully!');
    
  } catch (error) {
    console.error('\n❌ Test failed:', error.response?.data || error.message);
  }
}

testAPIs();