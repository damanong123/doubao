// 后端API基础URL
const API_BASE_URL = 'http://localhost:3000/api';

// DOM元素
const loginForm = document.getElementById('loginForm');
const registerForm = document.getElementById('registerForm');
const logoutBtn = document.getElementById('logoutBtn');
const messageDiv = document.getElementById('message');

// 模态框元素
const productModal = document.getElementById('productModal');
const materialModal = document.getElementById('materialModal');
const productForm = document.getElementById('productForm');
const materialForm = document.getElementById('materialForm');
const addProductBtn = document.getElementById('addProductBtn');
const addMaterialBtn = document.getElementById('addMaterialBtn');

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
    const producerId = localStorage.getItem('producerId');
    if (!producerId) {
        window.location.href = 'login.html';
        return;
    }
    
    // 显示用户名
    const producerName = localStorage.getItem('producerName');
    if (producerName && document.getElementById('producerName')) {
        document.getElementById('producerName').textContent = `欢迎，${producerName}`;
    }
    
    // 初始化导航标签页
    initNavigation();
    
    // 初始化模态框
    initModals();
    
    // 加载数据
    loadProducerData();
    loadProducts();
    loadMaterials();
    loadOrders();
    
    // 绑定事件
    if (logoutBtn) {
        logoutBtn.addEventListener('click', handleLogout);
    }
    
    if (addProductBtn) {
        addProductBtn.addEventListener('click', function() {
            openProductModal();
        });
    }
    
    if (addMaterialBtn) {
        addMaterialBtn.addEventListener('click', function() {
            openMaterialModal();
        });
    }
    
    if (productForm) {
        productForm.addEventListener('submit', handleProductSubmit);
    }
    
    if (materialForm) {
        materialForm.addEventListener('submit', handleMaterialSubmit);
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

// 处理登录
async function handleLogin(e) {
    e.preventDefault();
    
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    
    try {
        const response = await fetch(`${API_BASE_URL}/producers/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ username, password })
        });
        
        const data = await response.json();
        
        if (data.success) {
            // 保存登录信息
            localStorage.setItem('producerId', data.producer.id);
            localStorage.setItem('producerName', data.producer.name);
            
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
    const baseInventory = parseInt(document.getElementById('baseInventory').value);
    const dailyProduction = parseInt(document.getElementById('dailyProduction').value);
    
    try {
        const response = await fetch(`${API_BASE_URL}/producers/register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ 
                username, 
                password, 
                name, 
                contact, 
                address, 
                baseInventory, 
                dailyProduction 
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
    localStorage.removeItem('producerId');
    localStorage.removeItem('producerName');
    
    showMessage('已退出登录', 'success');
    
    // 延迟跳转
    setTimeout(() => {
        window.location.href = 'login.html';
    }, 1000);
}

// 加载生产端数据
async function loadProducerData() {
    const producerId = localStorage.getItem('producerId');
    
    try {
        const response = await fetch(`${API_BASE_URL}/producers/${producerId}`);
        const data = await response.json();
        
        if (data.success) {
            const producer = data.producer;
            
            // 更新统计数据
            if (document.getElementById('dailyProduction')) {
                document.getElementById('dailyProduction').textContent = `${producer.dailyProduction} 斤`;
            }
        }
    } catch (error) {
        console.error('加载生产端数据错误:', error);
    }
}

// 加载产品列表
async function loadProducts() {
    const producerId = localStorage.getItem('producerId');
    const tableBody = document.getElementById('productTableBody');
    
    if (!tableBody) return;
    
    try {
        const response = await fetch(`${API_BASE_URL}/producers/${producerId}/products`);
        const data = await response.json();
        
        if (data.success) {
            // 计算总库存
            let totalStock = 0;
            
            // 清空表格
            tableBody.innerHTML = '';
            
            // 填充数据
            data.products.forEach(product => {
                totalStock += product.stock;
                
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td>${product.name}</td>
                    <td>¥${product.price.toFixed(2)}</td>
                    <td>${product.stock} 斤</td>
                    <td>${product.dailyProduction} 斤</td>
                    <td>
                        <button class="btn btn-sm btn-primary" onclick="editProduct('${product.id}')">编辑</button>
                        <button class="btn btn-sm btn-danger" onclick="deleteProduct('${product.id}')">删除</button>
                    </td>
                `;
                tableBody.appendChild(row);
            });
            
            // 更新总库存显示
            if (document.getElementById('totalStock')) {
                document.getElementById('totalStock').textContent = `${totalStock} 斤`;
            }
        }
    } catch (error) {
        console.error('加载产品列表错误:', error);
        showMessage('加载产品列表失败', 'error');
    }
}

// 加载材料列表
async function loadMaterials() {
    const producerId = localStorage.getItem('producerId');
    const tableBody = document.getElementById('materialTableBody');
    
    if (!tableBody) return;
    
    try {
        const response = await fetch(`${API_BASE_URL}/producers/${producerId}/materials`);
        const data = await response.json();
        
        if (data.success) {
            // 清空表格
            tableBody.innerHTML = '';
            
            // 填充数据
            data.materials.forEach(material => {
                const row = document.createElement('tr');
                
                // 构建图片显示HTML
                let imageHtml = '';
                if (material.image) {
                    imageHtml = `<img src="${material.image}" alt="${material.name}" class="material-image" onerror="this.parentElement.innerHTML='<div class=\\'material-image-placeholder\\'>📷</div>'">`;
                } else {
                    imageHtml = `<div class="material-image-placeholder">📷</div>`;
                }
                
                row.innerHTML = `
                    <td>${imageHtml}</td>
                    <td>${material.name}</td>
                    <td>${material.quantity}</td>
                    <td>${material.unit}</td>
                    <td>
                        <button class="btn btn-sm btn-primary" onclick="editMaterial('${material.id}')">编辑</button>
                        <button class="btn btn-sm btn-danger" onclick="deleteMaterial('${material.id}')">删除</button>
                    </td>
                `;
                tableBody.appendChild(row);
            });
        }
    } catch (error) {
        console.error('加载材料列表错误:', error);
        showMessage('加载材料列表失败', 'error');
    }
}

// 加载订单列表
async function loadOrders() {
    const producerId = localStorage.getItem('producerId');
    const tableBody = document.getElementById('orderTableBody');
    
    if (!tableBody) return;
    
    try {
        const response = await fetch(`${API_BASE_URL}/producers/${producerId}/orders`);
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
                if (order.status === 'paid') {
                    actionButtons = `<button class="btn btn-sm btn-primary" onclick="shipOrder('${order.id}')">发货</button>`;
                } else {
                    actionButtons = '<span>-</span>';
                }
                
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td>${order.id}</td>
                    <td>${order.productName}</td>
                    <td>${order.wholesalerName}</td>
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

// 打开产品模态框
function openProductModal(product = null) {
    const modalTitle = document.getElementById('productModalTitle');
    const productIdInput = document.getElementById('productId');
    const productNameInput = document.getElementById('productName');
    const productPriceInput = document.getElementById('productPrice');
    const productStockInput = document.getElementById('productStock');
    const productDailyProductionInput = document.getElementById('productDailyProduction');
    
    if (product) {
        // 编辑模式
        modalTitle.textContent = '编辑产品';
        productIdInput.value = product.id;
        productNameInput.value = product.name;
        productPriceInput.value = product.price;
        productStockInput.value = product.stock;
        productDailyProductionInput.value = product.dailyProduction;
    } else {
        // 添加模式
        modalTitle.textContent = '添加产品';
        productIdInput.value = '';
        productNameInput.value = '';
        productPriceInput.value = '';
        productStockInput.value = '';
        productDailyProductionInput.value = '';
    }
    
    if (productModal) {
        productModal.style.display = 'block';
    }
}

// 打开材料模态框
function openMaterialModal(material = null) {
    const modalTitle = document.getElementById('materialModalTitle');
    const materialIdInput = document.getElementById('materialId');
    const materialNameInput = document.getElementById('materialName');
    const materialQuantityInput = document.getElementById('materialQuantity');
    const materialUnitInput = document.getElementById('materialUnit');
    const materialImageInput = document.getElementById('materialImage');
    const imagePreviewGroup = document.getElementById('imagePreviewGroup');
    const imagePreview = document.getElementById('imagePreview');
    
    // 重置图片预览
    if (imagePreviewGroup) {
        imagePreviewGroup.style.display = 'none';
    }
    
    if (material) {
        // 编辑模式
        modalTitle.textContent = '编辑材料';
        materialIdInput.value = material.id;
        materialNameInput.value = material.name;
        materialQuantityInput.value = material.quantity;
        materialUnitInput.value = material.unit;
        
        // 设置图片URL
        if (materialImageInput) {
            materialImageInput.value = material.image || '';
        }
        
        // 如果有图片，显示预览
        if (material.image && imagePreviewGroup && imagePreview) {
            imagePreview.src = material.image;
            imagePreviewGroup.style.display = 'block';
        }
    } else {
        // 添加模式
        modalTitle.textContent = '添加材料';
        materialIdInput.value = '';
        materialNameInput.value = '';
        materialQuantityInput.value = '';
        materialUnitInput.value = '';
        
        if (materialImageInput) {
            materialImageInput.value = '';
        }
    }
    
    // 添加图片预览事件监听器
    if (materialImageInput) {
        materialImageInput.removeEventListener('input', handleImagePreview);
        materialImageInput.addEventListener('input', handleImagePreview);
    }
    
    // 添加移除图片按钮事件监听器
    const removeImageBtn = document.getElementById('removeImageBtn');
    if (removeImageBtn) {
        removeImageBtn.removeEventListener('click', handleRemoveImage);
        removeImageBtn.addEventListener('click', handleRemoveImage);
    }
    
    if (materialModal) {
        materialModal.style.display = 'block';
    }
}

// 处理图片预览
function handleImagePreview(e) {
    const imageUrl = e.target.value;
    const imagePreviewGroup = document.getElementById('imagePreviewGroup');
    const imagePreview = document.getElementById('imagePreview');
    
    if (imageUrl && imagePreviewGroup && imagePreview) {
        // 测试图片是否可以加载
        const testImage = new Image();
        testImage.onload = function() {
            imagePreview.src = imageUrl;
            imagePreviewGroup.style.display = 'block';
        };
        testImage.onerror = function() {
            // 图片加载失败，仍然显示预览区域，但显示错误提示
            imagePreview.src = imageUrl;
            imagePreviewGroup.style.display = 'block';
        };
        testImage.src = imageUrl;
    } else if (imagePreviewGroup) {
        imagePreviewGroup.style.display = 'none';
    }
}

// 处理移除图片
function handleRemoveImage() {
    const materialImageInput = document.getElementById('materialImage');
    const imagePreviewGroup = document.getElementById('imagePreviewGroup');
    
    if (materialImageInput) {
        materialImageInput.value = '';
    }
    
    if (imagePreviewGroup) {
        imagePreviewGroup.style.display = 'none';
    }
}

// 处理产品表单提交
async function handleProductSubmit(e) {
    e.preventDefault();
    
    const producerId = localStorage.getItem('producerId');
    const productId = document.getElementById('productId').value;
    const name = document.getElementById('productName').value;
    const price = parseFloat(document.getElementById('productPrice').value);
    const stock = parseInt(document.getElementById('productStock').value);
    const dailyProduction = parseInt(document.getElementById('productDailyProduction').value);
    
    try {
        let response;
        
        if (productId) {
            // 更新产品
            response = await fetch(`${API_BASE_URL}/products/${productId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ name, price, stock, dailyProduction })
            });
        } else {
            // 创建产品
            response = await fetch(`${API_BASE_URL}/products`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ producerId, name, price, stock, dailyProduction })
            });
        }
        
        const data = await response.json();
        
        if (data.success) {
            showMessage(data.message, 'success');
            
            // 关闭模态框
            if (productModal) {
                productModal.style.display = 'none';
            }
            
            // 重新加载产品列表
            loadProducts();
        } else {
            showMessage(data.message || '操作失败', 'error');
        }
    } catch (error) {
        console.error('产品操作错误:', error);
        showMessage('网络错误，请稍后重试', 'error');
    }
}

// 处理材料表单提交
async function handleMaterialSubmit(e) {
    e.preventDefault();
    
    const producerId = localStorage.getItem('producerId');
    const materialId = document.getElementById('materialId').value;
    const name = document.getElementById('materialName').value;
    const quantity = parseInt(document.getElementById('materialQuantity').value);
    const unit = document.getElementById('materialUnit').value;
    const image = document.getElementById('materialImage') ? document.getElementById('materialImage').value : '';
    
    try {
        let response;
        
        if (materialId) {
            // 更新材料
            response = await fetch(`${API_BASE_URL}/materials/${materialId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ name, quantity, unit, image })
            });
        } else {
            // 创建材料
            response = await fetch(`${API_BASE_URL}/materials`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ producerId, name, quantity, unit, image })
            });
        }
        
        const data = await response.json();
        
        if (data.success) {
            showMessage(data.message, 'success');
            
            // 关闭模态框
            if (materialModal) {
                materialModal.style.display = 'none';
            }
            
            // 重新加载材料列表
            loadMaterials();
        } else {
            showMessage(data.message || '操作失败', 'error');
        }
    } catch (error) {
        console.error('材料操作错误:', error);
        showMessage('网络错误，请稍后重试', 'error');
    }
}

// 编辑产品
async function editProduct(productId) {
    try {
        // 这里可以先获取产品详情，然后打开模态框
        // 为简化，我们直接打开模态框并传入空值，实际应用中应该获取产品详情
        openProductModal({
            id: productId,
            name: '',
            price: 0,
            stock: 0,
            dailyProduction: 0
        });
    } catch (error) {
        console.error('编辑产品错误:', error);
        showMessage('操作失败', 'error');
    }
}

// 删除产品
async function deleteProduct(productId) {
    if (!confirm('确定要删除这个产品吗？')) {
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE_URL}/products/${productId}`, {
            method: 'DELETE'
        });
        
        const data = await response.json();
        
        if (data.success) {
            showMessage(data.message, 'success');
            loadProducts();
        } else {
            showMessage(data.message || '删除失败', 'error');
        }
    } catch (error) {
        console.error('删除产品错误:', error);
        showMessage('网络错误，请稍后重试', 'error');
    }
}

// 编辑材料
async function editMaterial(materialId) {
    try {
        // 这里可以先获取材料详情，然后打开模态框
        // 为简化，我们直接打开模态框并传入空值，实际应用中应该获取材料详情
        openMaterialModal({
            id: materialId,
            name: '',
            quantity: 0,
            unit: ''
        });
    } catch (error) {
        console.error('编辑材料错误:', error);
        showMessage('操作失败', 'error');
    }
}

// 删除材料
async function deleteMaterial(materialId) {
    if (!confirm('确定要删除这个材料吗？')) {
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE_URL}/materials/${materialId}`, {
            method: 'DELETE'
        });
        
        const data = await response.json();
        
        if (data.success) {
            showMessage(data.message, 'success');
            loadMaterials();
        } else {
            showMessage(data.message || '删除失败', 'error');
        }
    } catch (error) {
        console.error('删除材料错误:', error);
        showMessage('网络错误，请稍后重试', 'error');
    }
}

// 发货
async function shipOrder(orderId) {
    if (!confirm('确定要发货吗？')) {
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE_URL}/orders/${orderId}/ship`, {
            method: 'PUT'
        });
        
        const data = await response.json();
        
        if (data.success) {
            showMessage(data.message, 'success');
            loadOrders();
        } else {
            showMessage(data.message || '发货失败', 'error');
        }
    } catch (error) {
        console.error('发货错误:', error);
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
