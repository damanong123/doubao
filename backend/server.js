const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// 数据存储（内存中，实际应用中应使用数据库）
let producers = [];
let wholesalers = [];
let products = [];
let materials = [];
let orders = [];

// 初始化示例数据
function initSampleData() {
  // 示例生产端用户
  producers.push({
    id: 'p1',
    username: 'factory1',
    password: '123456',
    name: '第一豆包厂',
    contact: '13800138001',
    address: '北京市朝阳区',
    baseInventory: 100,
    dailyProduction: 50,
    createdAt: new Date().toISOString()
  });

  // 示例产品
  products.push({
    id: 'prod1',
    producerId: 'p1',
    name: '原味豆包',
    price: 3.0,
    stock: 100,
    dailyProduction: 50,
    createdAt: new Date().toISOString()
  });

  // 示例材料
  materials.push({
    id: 'mat1',
    producerId: 'p1',
    name: '面粉',
    quantity: 500,
    unit: 'kg',
    createdAt: new Date().toISOString()
  });

  // 示例用户批发端用户
  wholesalers.push({
    id: 'w1',
    username: 'wholesaler1',
    password: '123456',
    name: '张三批发',
    contact: '13900139001',
    address: '北京市海淀区',
    orderCount: 0,
    createdAt: new Date().toISOString()
  });
}

initSampleData();

// 公共路由

// 生产端注册
app.post('/api/producers/register', (req, res) => {
  const { username, password, name, contact, address, baseInventory, dailyProduction } = req.body;
  
  // 检查用户名是否已存在
  const existingProducer = producers.find(p => p.username === username);
  if (existingProducer) {
    return res.status(400).json({ success: false, message: '用户名已存在' });
  }
  
  const newProducer = {
    id: 'p' + Date.now(),
    username,
    password,
    name,
    contact,
    address,
    baseInventory,
    dailyProduction,
    createdAt: new Date().toISOString()
  };
  
  producers.push(newProducer);
  
  // 创建默认产品
  const defaultProduct = {
    id: 'prod' + Date.now(),
    producerId: newProducer.id,
    name: '豆包',
    price: 3.0,
    stock: baseInventory,
    dailyProduction,
    createdAt: new Date().toISOString()
  };
  products.push(defaultProduct);
  
  res.json({ 
    success: true, 
    message: '注册成功',
    producer: { ...newProducer, password: undefined }
  });
});

// 生产端登录
app.post('/api/producers/login', (req, res) => {
  const { username, password } = req.body;
  
  const producer = producers.find(p => p.username === username && p.password === password);
  if (!producer) {
    return res.status(401).json({ success: false, message: '用户名或密码错误' });
  }
  
  res.json({ 
    success: true, 
    message: '登录成功',
    producer: { ...producer, password: undefined }
  });
});

// 用户批发端注册
app.post('/api/wholesalers/register', (req, res) => {
  const { username, password, name, contact, address } = req.body;
  
  // 检查用户名是否已存在
  const existingWholesaler = wholesalers.find(w => w.username === username);
  if (existingWholesaler) {
    return res.status(400).json({ success: false, message: '用户名已存在' });
  }
  
  const newWholesaler = {
    id: 'w' + Date.now(),
    username,
    password,
    name,
    contact,
    address,
    orderCount: 0,
    createdAt: new Date().toISOString()
  };
  
  wholesalers.push(newWholesaler);
  
  res.json({ 
    success: true, 
    message: '注册成功',
    wholesaler: { ...newWholesaler, password: undefined }
  });
});

// 用户批发端登录
app.post('/api/wholesalers/login', (req, res) => {
  const { username, password } = req.body;
  
  const wholesaler = wholesalers.find(w => w.username === username && w.password === password);
  if (!wholesaler) {
    return res.status(401).json({ success: false, message: '用户名或密码错误' });
  }
  
  res.json({ 
    success: true, 
    message: '登录成功',
    wholesaler: { ...wholesaler, password: undefined }
  });
});

// 生产端相关路由

// 获取生产端信息
app.get('/api/producers/:id', (req, res) => {
  const { id } = req.params;
  const producer = producers.find(p => p.id === id);
  
  if (!producer) {
    return res.status(404).json({ success: false, message: '生产端不存在' });
  }
  
  res.json({ 
    success: true, 
    producer: { ...producer, password: undefined }
  });
});

// 更新生产端信息
app.put('/api/producers/:id', (req, res) => {
  const { id } = req.params;
  const { name, contact, address, baseInventory, dailyProduction } = req.body;
  
  const producerIndex = producers.findIndex(p => p.id === id);
  if (producerIndex === -1) {
    return res.status(404).json({ success: false, message: '生产端不存在' });
  }
  
  producers[producerIndex] = {
    ...producers[producerIndex],
    name: name || producers[producerIndex].name,
    contact: contact || producers[producerIndex].contact,
    address: address || producers[producerIndex].address,
    baseInventory: baseInventory || producers[producerIndex].baseInventory,
    dailyProduction: dailyProduction || producers[producerIndex].dailyProduction
  };
  
  res.json({ 
    success: true, 
    message: '更新成功',
    producer: { ...producers[producerIndex], password: undefined }
  });
});

// 获取生产端的产品列表
app.get('/api/producers/:id/products', (req, res) => {
  const { id } = req.params;
  const producerProducts = products.filter(p => p.producerId === id);
  
  res.json({ 
    success: true, 
    products: producerProducts
  });
});

// 创建产品
app.post('/api/products', (req, res) => {
  const { producerId, name, price, stock, dailyProduction } = req.body;
  
  const newProduct = {
    id: 'prod' + Date.now(),
    producerId,
    name,
    price,
    stock,
    dailyProduction,
    createdAt: new Date().toISOString()
  };
  
  products.push(newProduct);
  
  res.json({ 
    success: true, 
    message: '产品创建成功',
    product: newProduct
  });
});

// 更新产品
app.put('/api/products/:id', (req, res) => {
  const { id } = req.params;
  const { name, price, stock, dailyProduction } = req.body;
  
  const productIndex = products.findIndex(p => p.id === id);
  if (productIndex === -1) {
    return res.status(404).json({ success: false, message: '产品不存在' });
  }
  
  products[productIndex] = {
    ...products[productIndex],
    name: name || products[productIndex].name,
    price: price !== undefined ? price : products[productIndex].price,
    stock: stock !== undefined ? stock : products[productIndex].stock,
    dailyProduction: dailyProduction !== undefined ? dailyProduction : products[productIndex].dailyProduction
  };
  
  res.json({ 
    success: true, 
    message: '产品更新成功',
    product: products[productIndex]
  });
});

// 删除产品
app.delete('/api/products/:id', (req, res) => {
  const { id } = req.params;
  const productIndex = products.findIndex(p => p.id === id);
  
  if (productIndex === -1) {
    return res.status(404).json({ success: false, message: '产品不存在' });
  }
  
  products.splice(productIndex, 1);
  
  res.json({ 
    success: true, 
    message: '产品删除成功'
  });
});

// 获取生产端的材料列表
app.get('/api/producers/:id/materials', (req, res) => {
  const { id } = req.params;
  const producerMaterials = materials.filter(m => m.producerId === id);
  
  res.json({ 
    success: true, 
    materials: producerMaterials
  });
});

// 创建材料
app.post('/api/materials', (req, res) => {
  const { producerId, name, quantity, unit } = req.body;
  
  const newMaterial = {
    id: 'mat' + Date.now(),
    producerId,
    name,
    quantity,
    unit,
    createdAt: new Date().toISOString()
  };
  
  materials.push(newMaterial);
  
  res.json({ 
    success: true, 
    message: '材料创建成功',
    material: newMaterial
  });
});

// 更新材料
app.put('/api/materials/:id', (req, res) => {
  const { id } = req.params;
  const { name, quantity, unit } = req.body;
  
  const materialIndex = materials.findIndex(m => m.id === id);
  if (materialIndex === -1) {
    return res.status(404).json({ success: false, message: '材料不存在' });
  }
  
  materials[materialIndex] = {
    ...materials[materialIndex],
    name: name || materials[materialIndex].name,
    quantity: quantity !== undefined ? quantity : materials[materialIndex].quantity,
    unit: unit || materials[materialIndex].unit
  };
  
  res.json({ 
    success: true, 
    message: '材料更新成功',
    material: materials[materialIndex]
  });
});

// 删除材料
app.delete('/api/materials/:id', (req, res) => {
  const { id } = req.params;
  const materialIndex = materials.findIndex(m => m.id === id);
  
  if (materialIndex === -1) {
    return res.status(404).json({ success: false, message: '材料不存在' });
  }
  
  materials.splice(materialIndex, 1);
  
  res.json({ 
    success: true, 
    message: '材料删除成功'
  });
});

// 获取生产端的订单列表
app.get('/api/producers/:id/orders', (req, res) => {
  const { id } = req.params;
  const producerOrders = orders.filter(o => o.producerId === id);
  
  // 关联批发端用户信息
  const ordersWithWholesaler = producerOrders.map(order => {
    const wholesaler = wholesalers.find(w => w.id === order.wholesalerId);
    return {
      ...order,
      wholesalerName: wholesaler ? wholesaler.name : '未知用户',
      wholesalerContact: wholesaler ? wholesaler.contact : ''
    };
  });
  
  res.json({ 
    success: true, 
    orders: ordersWithWholesaler
  });
});

// 用户批发端相关路由

// 获取所有生产端列表
app.get('/api/producers', (req, res) => {
  const producersList = producers.map(p => ({
    ...p,
    password: undefined
  }));
  
  res.json({ 
    success: true, 
    producers: producersList
  });
});

// 获取生产端的详细信息和产品
app.get('/api/producers/:id/details', (req, res) => {
  const { id } = req.params;
  const producer = producers.find(p => p.id === id);
  
  if (!producer) {
    return res.status(404).json({ success: false, message: '生产端不存在' });
  }
  
  const producerProducts = products.filter(p => p.producerId === id);
  
  res.json({ 
    success: true, 
    producer: { ...producer, password: undefined },
    products: producerProducts
  });
});

// 创建订单
app.post('/api/orders', (req, res) => {
  const { producerId, wholesalerId, productId, quantity, deliveryAddress } = req.body;
  
  // 检查产品是否存在
  const product = products.find(p => p.id === productId && p.producerId === producerId);
  if (!product) {
    return res.status(404).json({ success: false, message: '产品不存在' });
  }
  
  // 检查库存是否足够
  if (product.stock < quantity) {
    return res.status(400).json({ success: false, message: '库存不足' });
  }
  
  // 获取批发端用户信息
  const wholesaler = wholesalers.find(w => w.id === wholesalerId);
  if (!wholesaler) {
    return res.status(404).json({ success: false, message: '批发端用户不存在' });
  }
  
  // 计算价格（如果用户已经下过2次单，则打9折）
  let finalPrice = product.price;
  let discountApplied = false;
  
  if (wholesaler.orderCount >= 2) {
    finalPrice = product.price * 0.9;
    discountApplied = true;
  }
  
  const totalAmount = finalPrice * quantity;
  
  // 创建订单
  const newOrder = {
    id: 'ord' + Date.now(),
    producerId,
    wholesalerId,
    productId,
    productName: product.name,
    quantity,
    unitPrice: finalPrice,
    originalUnitPrice: product.price,
    discountApplied,
    totalAmount,
    deliveryAddress,
    status: 'pending', // pending, paid, shipped, delivered
    createdAt: new Date().toISOString(),
    paidAt: null,
    shippedAt: null,
    deliveredAt: null
  };
  
  orders.push(newOrder);
  
  // 扣减库存
  const productIndex = products.findIndex(p => p.id === productId);
  products[productIndex].stock -= quantity;
  
  res.json({ 
    success: true, 
    message: '订单创建成功',
    order: newOrder
  });
});

// 支付订单
app.put('/api/orders/:id/pay', (req, res) => {
  const { id } = req.params;
  const orderIndex = orders.findIndex(o => o.id === id);
  
  if (orderIndex === -1) {
    return res.status(404).json({ success: false, message: '订单不存在' });
  }
  
  if (orders[orderIndex].status !== 'pending') {
    return res.status(400).json({ success: false, message: '订单状态不正确' });
  }
  
  orders[orderIndex].status = 'paid';
  orders[orderIndex].paidAt = new Date().toISOString();
  
  res.json({ 
    success: true, 
    message: '支付成功',
    order: orders[orderIndex]
  });
});

// 发货
app.put('/api/orders/:id/ship', (req, res) => {
  const { id } = req.params;
  const orderIndex = orders.findIndex(o => o.id === id);
  
  if (orderIndex === -1) {
    return res.status(404).json({ success: false, message: '订单不存在' });
  }
  
  if (orders[orderIndex].status !== 'paid') {
    return res.status(400).json({ success: false, message: '订单状态不正确' });
  }
  
  orders[orderIndex].status = 'shipped';
  orders[orderIndex].shippedAt = new Date().toISOString();
  
  res.json({ 
    success: true, 
    message: '发货成功',
    order: orders[orderIndex]
  });
});

// 确认收货
app.put('/api/orders/:id/deliver', (req, res) => {
  const { id } = req.params;
  const orderIndex = orders.findIndex(o => o.id === id);
  
  if (orderIndex === -1) {
    return res.status(404).json({ success: false, message: '订单不存在' });
  }
  
  if (orders[orderIndex].status !== 'shipped') {
    return res.status(400).json({ success: false, message: '订单状态不正确' });
  }
  
  orders[orderIndex].status = 'delivered';
  orders[orderIndex].deliveredAt = new Date().toISOString();
  
  // 增加批发端用户的订单计数
  const wholesalerId = orders[orderIndex].wholesalerId;
  const wholesalerIndex = wholesalers.findIndex(w => w.id === wholesalerId);
  if (wholesalerIndex !== -1) {
    wholesalers[wholesalerIndex].orderCount += 1;
  }
  
  res.json({ 
    success: true, 
    message: '确认收货成功',
    order: orders[orderIndex]
  });
});

// 获取批发端用户的订单列表
app.get('/api/wholesalers/:id/orders', (req, res) => {
  const { id } = req.params;
  const wholesalerOrders = orders.filter(o => o.wholesalerId === id);
  
  // 关联生产端和产品信息
  const ordersWithDetails = wholesalerOrders.map(order => {
    const producer = producers.find(p => p.id === order.producerId);
    return {
      ...order,
      producerName: producer ? producer.name : '未知生产端',
      producerContact: producer ? producer.contact : ''
    };
  });
  
  res.json({ 
    success: true, 
    orders: ordersWithDetails
  });
});

// 获取订单详情
app.get('/api/orders/:id', (req, res) => {
  const { id } = req.params;
  const order = orders.find(o => o.id === id);
  
  if (!order) {
    return res.status(404).json({ success: false, message: '订单不存在' });
  }
  
  // 关联生产端和批发端信息
  const producer = producers.find(p => p.id === order.producerId);
  const wholesaler = wholesalers.find(w => w.id === order.wholesalerId);
  
  const orderWithDetails = {
    ...order,
    producerName: producer ? producer.name : '未知生产端',
    producerContact: producer ? producer.contact : '',
    wholesalerName: wholesaler ? wholesaler.name : '未知批发端',
    wholesalerContact: wholesaler ? wholesaler.contact : ''
  };
  
  res.json({ 
    success: true, 
    order: orderWithDetails
  });
});

// 获取批发端用户信息
app.get('/api/wholesalers/:id', (req, res) => {
  const { id } = req.params;
  const wholesaler = wholesalers.find(w => w.id === id);
  
  if (!wholesaler) {
    return res.status(404).json({ success: false, message: '批发端用户不存在' });
  }
  
  res.json({ 
    success: true, 
    wholesaler: { ...wholesaler, password: undefined }
  });
});

// 静态文件服务
app.use(express.static(path.join(__dirname, '../frontend')));

// 启动服务器
app.listen(PORT, () => {
  console.log(`豆包管理平台服务器运行在 http://localhost:${PORT}`);
  console.log(`生产端: http://localhost:${PORT}/producer/index.html`);
  console.log(`批发端: http://localhost:${PORT}/wholesaler/index.html`);
});
