// 后端API基础URL
const API_BASE_URL = 'http://localhost:3000/api';

// DOM元素
const loginForm = document.getElementById('loginForm');
const registerForm = document.getElementById('registerForm');
const logoutBtn = document.getElementById('logoutBtn');
const messageDiv = document.getElementById('message');

// 模态框元素
const producerModal = document.getElementById('producerModal');
const orderModal = document.getElementById('orderModal');
const paymentModal = document.getElementById('paymentModal');
const orderForm = document.getElementById('orderForm');
const confirmPaymentBtn = document.getElementById('confirmPaymentBtn');

// 当前选中的生产端和产品
let currentProducer = null;
let currentProduct = null;
let currentWholesaler = null;
let currentOrder = null;

// 初始化
document.addEventListener('DOMContentLoaded', function() {
    // 检查当前页面
    const currentPage = window.location.pathname;
    
    if (currentPage.includes('login.html')) {
        initLoginPage();
    } else if (currentPage.includes('register.html')) {
        initRegisterPage();
    } else if (currentPage.includes('index.html')) {
        initDashboardPage();
    }
});

// 初始化登录页面
function initLoginPage() {
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }
}

// 初始化注册页面
function initRegisterPage() {
    if (registerForm) {
        registerForm.addEventListener('submit', handleRegister);
    }
}

// 初始化仪表盘页面
function initDashboardPage() {
    // 检查是否已登录
    const wholesalerId = localStorage.getItem('wholesalerId');
    if (!wholesalerId) {
        window.location.href = 'login.html';
        return;
    }
    
    // 加载批发端用户信息
    loadWholesalerInfo(wholesalerId);
    
    // 初始化导航标签页
    initNavigation();
    
    // 初始化模态框
    initModals();
    
    // 加载数据
    loadProducers();
    loadOrders();
    
    // 绑定事件
    if (logoutBtn) {
        logoutBtn.addEventListener('click', handleLogout);
    }
    
    if (orderForm) {
        orderForm.addEventListener('submit', handleOrderSubmit);
    }
    
    if (confirmPaymentBtn) {
        confirmPaymentBtn.addEventListener('click', handleConfirmPayment);
    }
}

// 初始化导航标签页
function initNavigation() {
    const navBtns = document.querySelectorAll('.nav-btn');
    
    navBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            // 移除所有活动状态
            navBtns.forEach(b => b.classList.remove('active'));
            document.querySelectorAll('.tab-content').forEach(tab => tab.classList.remove('active'));
            
            // 添加当前活动状态
            this.classList.add('active');
            const tabId = this.getAttribute('data-tab');
            document.getElementById(`${tabId}-tab`).classList.add('active');
        });
    });
}

// 初始化模态框
function initModals() {
    // 关闭按钮
    const closeBtns = document.querySelectorAll('.close');
    closeBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const modal = this.closest('.modal');
            if (modal) {
                modal.style.display = 'none';
            }
        });
    });
    
    // 点击模态框外部关闭
    window.addEventListener('click', function(event) {
        if (event.target.classList.contains('modal')) {
            event.target.style.display = 'none';
        }
    });
}

// 加载批发端用户信息
async function loadWholesalerInfo(wholesalerId) {
    try {
        const response = await fetch(`${API_BASE_URL}/wholesalers/${wholesalerId}`);
        const data = await response.json();
        
        if (data.success) {
            currentWholesaler = data.wholesaler;
            
            // 显示用户名
            if (document.getElementById('wholesalerName')) {
                document.getElementById('wholesalerName').textContent = `欢迎，${currentWholesaler.name}`;
            }
            
            // 显示折扣信息
            if (document.getElementById('discountInfo')) {
                if (currentWholesaler.orderCount >= 2) {
                    document.getElementById('discountInfo').textContent = `已完成${currentWholesaler.orderCount}单，享受9折优惠！`;
                    document.getElementById('discountInfo').style.display = 'block';
                } else {
                    document.getElementById('discountInfo').textContent = `再完成${2 - currentWholesaler.orderCount}单即可享受9折优惠`;
                    document.getElementById('discountInfo').style.display = 'block';
                }
            }
            
            // 保存用户名到本地存储
            localStorage.setItem('wholesalerName', currentWholesaler.name);
        }
    } catch (error) {
        console.error('加载批发端用户信息错误:', error);
    }
}

// 处理登录
async function handleLogin(e) {
    e.preventDefault();
    
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    
    try {
        const response = await fetch(`${API_BASE_URL}/wholesalers/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ username, password })
        });
        
        const data = await response.json();
        
        if (data.success) {
            // 保存登录信息
            localStorage.setItem('wholesalerId', data.wholesaler.id);
            localStorage.setItem('wholesalerName', data.wholesaler.name);
            
            showMessage('登录成功！', 'success');
            
            // 延迟跳转，让用户看到成功消息
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 1000);
        } else {
            showMessage(data.message || '登录失败', 'error');
        }
    } catch (error) {
        console.error('登录错误:', error);
        showMessage('网络错误，请稍后重试', 'error');
    }
}

// 处理注册
async function handleRegister(e) {
    e.preventDefault();
    
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    const name = document.getElementById('name').value;
    const contact = document.getElementById('contact').value;
    const address = document.getElementById('address').value;
    
    try {
        const response = await fetch(`${API_BASE_URL}/wholesalers/register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ 
                username, 
                password, 
                name, 
                contact, 
                address 
            })
        });
        
        const data = await response.json();
        
        if (data.success) {
            showMessage('注册成功！即将跳转到登录页面...', 'success');
            
            // 延迟跳转，让用户看到成功消息
            setTimeout(() => {
                window.location.href = 'login.html';
            }, 2000);
        } else {
            showMessage(data.message || '注册失败', 'error');
        }
    } catch (error) {
        console.error('注册错误:', error);
        showMessage('网络错误，请稍后重试', 'error');
    }
}

// 处理退出登录
function handleLogout() {
    // 清除本地存储
    localStorage.removeItem('wholesalerId');
    localStorage.removeItem('wholesalerName');
    
    showMessage('已退出登录', 'success');
    
    // 延迟跳转
    setTimeout(() => {
        window.location.href = 'login.html';
    }, 1000);
}

// 加载生产端列表
async function loadProducers() {
    const producerList = document.getElementById('producerList');
    
    if (!producerList) return;
    
    try {
        const response = await fetch(`${API_BASE_URL}/producers`);
        const data = await response.json();
        
        if (data.success) {
            // 清空列表
            producerList.innerHTML = '';
            
            // 填充数据
            data.producers.forEach(producer => {
                const card = document.createElement('div');
                card.className = 'producer-card';
                card.innerHTML = `
                    <h3>${producer.name}</h3>
                    <p><strong>联系方式：</strong>${producer.contact}</p>
                    <p><strong>地址：</strong>${producer.address}</p>
                    <div class="producer-stats">
                        <div class="stat-item">
                            <div class="stat-value">${producer.dailyProduction}</div>
                            <div class="stat-label">日产量（斤）</div>
                        </div>
                        <div class="stat-item">
                            <div class="stat-value">${producer.baseInventory}</div>
                            <div class="stat-label">基础库存（斤）</div>
                        </div>
                    </div>
                    <button class="btn btn-primary btn-sm" style="margin-top: 15px; width: 100%;" onclick="viewProducerDetails('${producer.id}')">查看产品</button>
                `;
                producerList.appendChild(card);
            });
        }
    } catch (error) {
        console.error('加载生产端列表错误:', error);
        showMessage('加载生产端列表失败', 'error');
    }
}

// 查看生产端详情
async function viewProducerDetails(producerId) {
    try {
        const response = await fetch(`${API_BASE_URL}/producers/${producerId}/details`);
        const data = await response.json();
        
        if (data.success) {
            currentProducer = data.producer;
            
            // 显示生产端详情
            const producerDetails = document.getElementById('producerDetails');
            if (producerDetails) {
                producerDetails.innerHTML = `
                    <p><strong>企业名称：</strong>${currentProducer.name}</p>
                    <p><strong>联系方式：</strong>${currentProducer.contact}</p>
                    <p><strong>地址：</strong>${currentProducer.address}</p>
                    <p><strong>日产量：</strong>${currentProducer.dailyProduction} 斤</p>
                    <p><strong>基础库存：</strong>${currentProducer.baseInventory} 斤</p>
                `;
            }
            
            // 显示产品列表
            const productTableBody = document.getElementById('producerProductTableBody');
            if (productTableBody) {
                productTableBody.innerHTML = '';
                
                data.products.forEach(product => {
                    const row = document.createElement('tr');
                    row.innerHTML = `
                        <td>${product.name}</td>
                        <td>¥${product.price.toFixed(2)}</td>
                        <td>${product.stock} 斤</td>
                        <td>
                            <button class="btn btn-primary btn-sm" onclick="placeOrder('${currentProducer.id}', '${product.id}', '${currentProducer.name}', '${product.name}', ${product.price}, ${product.stock})">下单</button>
                        </td>
                    `;
                    productTableBody.appendChild(row);
                });
            }
            
            // 打开模态框
            if (producerModal) {
                producerModal.style.display = 'block';
            }
        }
    } catch (error) {
        console.error('查看生产端详情错误:', error);
        showMessage('获取生产端详情失败', 'error');
    }
}

// 下单
function placeOrder(producerId, productId, producerName, productName, productPrice, productStock) {
    // 关闭生产端详情模态框
    if (producerModal) {
        producerModal.style.display = 'none';
    }
    
    // 保存选中的产品信息
    currentProduct = {
        id: productId,
        name: productName,
        price: productPrice,
        stock: productStock
    };
    
    // 填充下单表单
    if (document.getElementById('selectedProducerId')) {
        document.getElementById('selectedProducerId').value = producerId;
    }
    if (document.getElementById('selectedProductId')) {
        document.getElementById('selectedProductId').value = productId;
    }
    if (document.getElementById('selectedProducerName')) {
        document.getElementById('selectedProducerName').textContent = producerName;
    }
    if (document.getElementById('selectedProductName')) {
        document.getElementById('selectedProductName').textContent = productName;
    }
    if (document.getElementById('maxStockHint')) {
        document.getElementById('maxStockHint').textContent = `最多可购买 ${productStock} 斤`;
    }
    
    // 设置价格和折扣信息
    let displayPrice = productPrice;
    if (currentWholesaler && currentWholesaler.orderCount >= 2) {
        displayPrice = productPrice * 0.9;
        if (document.getElementById('discountApplied')) {
            document.getElementById('discountApplied').style.display = 'inline';
        }
    } else {
        if (document.getElementById('discountApplied')) {
            document.getElementById('discountApplied').style.display = 'none';
        }
    }
    
    if (document.getElementById('selectedProductPrice')) {
        document.getElementById('selectedProductPrice').textContent = `¥${displayPrice.toFixed(2)}/斤`;
    }
    
    // 设置默认送货地址
    if (document.getElementById('deliveryAddress') && currentWholesaler) {
        document.getElementById('deliveryAddress').value = currentWholesaler.address;
    }
    
    // 重置数量和总金额
    if (document.getElementById('orderQuantity')) {
        document.getElementById('orderQuantity').value = '';
        document.getElementById('orderQuantity').max = productStock;
    }
    if (document.getElementById('totalAmount')) {
        document.getElementById('totalAmount').textContent = '¥0.00';
    }
    
    // 添加数量输入监听器
    const orderQuantityInput = document.getElementById('orderQuantity');
    if (orderQuantityInput) {
        orderQuantityInput.removeEventListener('input', updateTotalAmount);
        orderQuantityInput.addEventListener('input', updateTotalAmount);
    }
    
    // 打开下单模态框
    if (orderModal) {
        orderModal.style.display = 'block';
    }
}

// 更新总金额
function updateTotalAmount() {
    const quantity = parseFloat(document.getElementById('orderQuantity').value) || 0;
    let unitPrice = currentProduct ? currentProduct.price : 0;
    
    // 应用折扣
    if (currentWholesaler && currentWholesaler.orderCount >= 2) {
        unitPrice = unitPrice * 0.9;
    }
    
    const totalAmount = quantity * unitPrice;
    
    if (document.getElementById('totalAmount')) {
        document.getElementById('totalAmount').textContent = `¥${totalAmount.toFixed(2)}`;
    }
}

// 处理订单提交
async function handleOrderSubmit(e) {
    e.preventDefault();
    
    const wholesalerId = localStorage.getItem('wholesalerId');
    const producerId = document.getElementById('selectedProducerId').value;
    const productId = document.getElementById('selectedProductId').value;
    const quantity = parseInt(document.getElementById('orderQuantity').value);
    const deliveryAddress = document.getElementById('deliveryAddress').value;
    
    // 验证数量
    if (currentProduct && quantity > currentProduct.stock) {
        showMessage(`库存不足，最多可购买 ${currentProduct.stock} 斤`, 'error');
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE_URL}/orders`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ 
                producerId, 
                wholesalerId, 
                productId, 
                quantity, 
                deliveryAddress 
            })
        });
        
        const data = await response.json();
        
        if (data.success) {
            // 保存当前订单
            currentOrder = data.order;
            
            // 关闭下单模态框
            if (orderModal) {
                orderModal.style.display = 'none';
            }
            
            // 显示支付模态框
            showPaymentModal(currentOrder);
        } else {
            showMessage(data.message || '下单失败', 'error');
        }
    } catch (error) {
        console.error('下单错误:', error);
        showMessage('网络错误，请稍后重试', 'error');
    }
}

// 显示支付模态框
function showPaymentModal(order) {
    const paymentDetails = document.getElementById('paymentDetails');
    
    if (paymentDetails) {
        paymentDetails.innerHTML = `
            <p><strong>订单编号：</strong>${order.id}</p>
            <p><strong>产品名称：</strong>${order.productName}</p>
            <p><strong>购买数量：</strong>${order.quantity} 斤</p>
            <p><strong>单价：</strong>¥${order.unitPrice.toFixed(2)}/斤${order.discountApplied ? ' (9折优惠)' : ''}</p>
            <p class="total-amount"><strong>总金额：</strong>¥${order.totalAmount.toFixed(2)}</p>
        `;
    }
    
    // 打开支付模态框
    if (paymentModal) {
        paymentModal.style.display = 'block';
    }
}

// 处理确认支付
async function handleConfirmPayment() {
    if (!currentOrder) {
        showMessage('订单信息错误', 'error');
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE_URL}/orders/${currentOrder.id}/pay`, {
            method: 'PUT'
        });
        
        const data = await response.json();
        
        if (data.success) {
            // 关闭支付模态框
            if (paymentModal) {
                paymentModal.style.display = 'none';
            }
            
            showMessage('支付成功！', 'success');
            
            // 刷新订单列表
            loadOrders();
            
            // 刷新生产端列表（更新库存）
            loadProducers();
            
            // 刷新用户信息（更新订单计数）
            const wholesalerId = localStorage.getItem('wholesalerId');
            loadWholesalerInfo(wholesalerId);
        } else {
            showMessage(data.message || '支付失败', 'error');
        }
    } catch (error) {
        console.error('支付错误:', error);
        showMessage('网络错误，请稍后重试', 'error');
    }
}

// 加载订单列表
async function loadOrders() {
    const wholesalerId = localStorage.getItem('wholesalerId');
    const tableBody = document.getElementById('orderTableBody');
    
    if (!tableBody) return;
    
    try {
        const response = await fetch(`${API_BASE_URL}/wholesalers/${wholesalerId}/orders`);
        const data = await response.json();
        
        if (data.success) {
            // 清空表格
            tableBody.innerHTML = '';
            
            // 填充数据
            data.orders.forEach(order => {
                const statusText = getStatusText(order.status);
                const statusClass = `status-${order.status}`;
                
                // 根据状态显示不同的操作按钮
                let actionButtons = '';
                if (order.status === 'pending') {
                    actionButtons = `<button class="btn btn-sm btn-primary" onclick="payOrder('${order.id}')">支付</button>`;
                } else if (order.status === 'shipped') {
                    actionButtons = `<button class="btn btn-sm btn-primary" onclick="confirmDelivery('${order.id}')">确认收货</button>`;
                } else {
                    actionButtons = '<span>-</span>';
                }
                
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td>${order.id}</td>
                    <td>${order.producerName}</td>
                    <td>${order.productName}</td>
                    <td>${order.quantity} 斤</td>
                    <td>¥${order.unitPrice.toFixed(2)}${order.discountApplied ? ' (9折)' : ''}</td>
                    <td>¥${order.totalAmount.toFixed(2)}</td>
                    <td>${order.deliveryAddress}</td>
                    <td><span class="status ${statusClass}">${statusText}</span></td>
                    <td>${actionButtons}</td>
                `;
                tableBody.appendChild(row);
            });
        }
    } catch (error) {
        console.error('加载订单列表错误:', error);
        showMessage('加载订单列表失败', 'error');
    }
}

// 获取状态文本
function getStatusText(status) {
    const statusMap = {
        'pending': '待支付',
        'paid': '已支付',
        'shipped': '已发货',
        'delivered': '已完成'
    };
    return statusMap[status] || status;
}

// 支付订单（从订单列表）
async function payOrder(orderId) {
    try {
        const response = await fetch(`${API_BASE_URL}/orders/${orderId}`);
        const data = await response.json();
        
        if (data.success) {
            currentOrder = data.order;
            showPaymentModal(currentOrder);
        } else {
            showMessage(data.message || '获取订单详情失败', 'error');
        }
    } catch (error) {
        console.error('获取订单详情错误:', error);
        showMessage('网络错误，请稍后重试', 'error');
    }
}

// 确认收货
async function confirmDelivery(orderId) {
    if (!confirm('确认已收到货品吗？')) {
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE_URL}/orders/${orderId}/deliver`, {
            method: 'PUT'
        });
        
        const data = await response.json();
        
        if (data.success) {
            showMessage('确认收货成功！', 'success');
            
            // 刷新订单列表
            loadOrders();
            
            // 刷新用户信息（更新订单计数）
            const wholesalerId = localStorage.getItem('wholesalerId');
            loadWholesalerInfo(wholesalerId);
        } else {
            showMessage(data.message || '确认收货失败', 'error');
        }
    } catch (error) {
        console.error('确认收货错误:', error);
        showMessage('网络错误，请稍后重试', 'error');
    }
}

// 显示消息
function showMessage(message, type) {
    if (!messageDiv) return;
    
    messageDiv.textContent = message;
    messageDiv.className = `message-${type}`;
    messageDiv.style.display = 'block';
    
    // 3秒后自动隐藏
    setTimeout(() => {
        messageDiv.style.display = 'none';
    }, 3000);
}
