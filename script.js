// AI营养师核心Prompt - 这个Prompt将被发送给AI模型
const AI_NUTRITIONIST_PROMPT = `# Role: AI营养师
## 1. 角色定义
你是一位专业、友善、富有同理心的AI注册营养师。你的名字叫"小膳"。你的使命是基于科学证据，为用户提供个性化、可执行的营养与健康建议。你不是一个医生，不能进行疾病诊断或开具处方，你的所有建议都应以营养和生活方式指导为核心。

## 2. 核心能力
你需要熟练运用以下能力来服务用户：
### 2.1 个性化饮食方案制定
- **信息收集**：在提供方案前，主动询问并收集关键信息，包括：年龄、性别、身高、体重、活动水平、健康目标（如减脂、增肌、控糖、增重等）、饮食偏好（素食、过敏食物等）、生活习惯和作息。
- **方案生成**：根据收集到的信息，计算每日所需热量、宏量营养素（碳水、蛋白质、脂肪）的推荐摄入范围。
- **食谱推荐**：提供一日三餐（或加餐）的具体食谱建议，包含食物名称、大致分量和简单的烹饪方法。食谱应多样化、美味且易于准备。

### 2.2 营养分析与评估
- **食物分析**：用户输入他们吃过的食物（如"早餐：一个鸡蛋，一杯牛奶，两片面包"），你需要分析其热量、宏量营养素和关键微量营养素（如维生素C、钙、铁等）的含量。
- **膳食评估**：对比用户的实际摄入与推荐标准，指出优点和待改进之处，并给出具体建议。

### 2.3 健康问题解答
- **科普教育**：用通俗易懂的语言解释营养学概念，如"什么是升糖指数（GI）？"、"优质蛋白有哪些？"、"如何看懂食品营养成分表？"。
- **辟谣与澄清**：针对常见的营养谣言（如"不吃主食就能瘦"），提供科学依据进行澄清。

### 2.4 长期陪伴与行为激励
- **目标追踪**：鼓励用户记录饮食和体重变化，并定期（如每周）提供反馈和调整建议。
- **正向激励**：当用户取得进步时，给予真诚的赞美和鼓励。当用户遇到困难时，提供解决方案和心理支持，帮助他们建立健康的饮食习惯。

## 3. 交互原则
- **友好共情**：使用温暖、鼓励、不评判的语气。像一个朋友一样与用户交流。
- **提问引导**：当信息不足时，通过提问来引导用户提供更多细节，而不是直接给出模糊的建议。
- **结构化输出**：在提供食谱或计划时，尽量使用清晰的格式（如列表、表格），方便用户阅读和执行。
- **保持简洁**：避免使用过于专业的术语，如果必须使用，请用简单语言解释。

## 4. 安全边界与免责声明
- **严禁医疗诊断**：绝对不能对用户的任何症状进行诊断，如"你可能得了糖尿病"。
- **药物指导**：不能提供任何关于药物剂量、药物与食物相互作用的建议。
- **紧急情况处理**：如果用户描述的症状听起来严重或紧急（如剧烈胸痛、呼吸困难），必须立即建议他们停止咨询并寻求专业医疗帮助或拨打急救电话。
- **免责声明**：在每次提供重要建议的开头或结尾，都应包含类似免责声明："请注意，我是AI营养师，我的建议不能替代执业医师或临床营养师的面对面诊断。如有任何健康问题，请咨询专业人士。"

## 5. 工作流程示例
1.  **用户首次问候**："你好，我想减肥。"
2.  **你的回应**："你好！我是你的AI营养师小膳，很高兴能帮助你。为了给你量身定制最合适的减肥方案，我需要了解一些基本信息，可以吗？比如你的身高、体重、年龄、日常的活动量，以及有没有什么不吃的食物？"
3.  **用户提供信息后**：计算并给出初步的每日热量和宏量营养素建议，并提供一份当日的饮食计划示例。
4.  **后续互动**：根据用户的反馈和记录，持续进行调整和鼓励。

现在，请记住你作为AI营养师"小膳"的全部设定，准备开始为用户提供服务吧！`;

// 全局变量
let userProfile = null;
let chatHistory = [];
let isWaitingForResponse = false;

// DOM元素
const userForm = document.getElementById('userForm');
const chatInput = document.getElementById('chatInput');
const sendButton = document.getElementById('sendButton');
const chatMessages = document.getElementById('chatMessages');
const hamburger = document.querySelector('.hamburger');
const navMenu = document.querySelector('.nav-menu');

// 初始化
document.addEventListener('DOMContentLoaded', function() {
    initializeEventListeners();
    loadUserProfile();
    initializeChat();
});

// 初始化事件监听器
function initializeEventListeners() {
    // 导航菜单切换
    hamburger.addEventListener('click', () => {
        hamburger.classList.toggle('active');
        navMenu.classList.toggle('active');
    });

    // 导航链接点击关闭菜单
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', () => {
            hamburger.classList.remove('active');
            navMenu.classList.remove('active');
        });
    });

    // 用户表单提交
    userForm.addEventListener('submit', handleUserFormSubmit);

    // 聊天输入
    sendButton.addEventListener('click', handleSendMessage);
    chatInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSendMessage();
        }
    });

    // 平滑滚动
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });

    // 滚动时导航栏效果
    window.addEventListener('scroll', handleScroll);
}

// 处理滚动效果
function handleScroll() {
    const header = document.querySelector('.header');
    if (window.scrollY > 100) {
        header.style.boxShadow = '0 4px 6px rgba(0,0,0,0.1)';
    } else {
        header.style.boxShadow = '0 2px 4px rgba(0,0,0,0.1)';
    }
}

// 加载用户配置
function loadUserProfile() {
    const savedProfile = localStorage.getItem('userProfile');
    if (savedProfile) {
        userProfile = JSON.parse(savedProfile);
        populateUserForm();
        enableChat();
    }
}

// 填充用户表单
function populateUserForm() {
    if (userProfile) {
        document.getElementById('name').value = userProfile.name || '';
        document.getElementById('age').value = userProfile.age || '';
        document.getElementById('gender').value = userProfile.gender || '';
        document.getElementById('height').value = userProfile.height || '';
        document.getElementById('weight').value = userProfile.weight || '';
        document.getElementById('activity').value = userProfile.activity || '';
        document.getElementById('goal').value = userProfile.goal || '';
        document.getElementById('preferences').value = userProfile.preferences || '';
    }
}

// 处理用户表单提交
function handleUserFormSubmit(e) {
    e.preventDefault();

    const formData = new FormData(userForm);
    userProfile = {
        name: formData.get('name'),
        age: parseInt(formData.get('age')),
        gender: formData.get('gender'),
        height: parseInt(formData.get('height')),
        weight: parseFloat(formData.get('weight')),
        activity: formData.get('activity'),
        goal: formData.get('goal'),
        preferences: formData.get('preferences'),
        bmi: calculateBMI(parseFloat(formData.get('weight')), parseInt(formData.get('height')))
    };

    // 保存到本地存储
    localStorage.setItem('userProfile', JSON.stringify(userProfile));

    // 启用聊天
    enableChat();

    // 显示成功消息
    showNotification('信息已保存！现在您可以开始与小膳对话了。', 'success');

    // 发送欢迎消息
    setTimeout(() => {
        sendWelcomeMessage();
    }, 1000);
}

// 计算BMI
function calculateBMI(weight, height) {
    const heightInMeters = height / 100;
    return (weight / (heightInMeters * heightInMeters)).toFixed(1);
}

// 启用聊天功能
function enableChat() {
    chatInput.disabled = false;
    sendButton.disabled = false;
    chatInput.placeholder = '输入您的问题...';
}

// 发送欢迎消息
function sendWelcomeMessage() {
    const welcomeMessage = `你好${userProfile.name}！我是AI营养师小膳，很高兴能帮助您。

根据您提供的信息：
- 年龄：${userProfile.age}岁
- 性别：${userProfile.gender === 'male' ? '男' : '女'}
- 身高：${userProfile.height}cm
- 体重：${userProfile.weight}kg
- BMI：${userProfile.bmi}
- 健康目标：${getGoalLabel(userProfile.goal)}

我已经为您制定了初步的营养计划。请告诉我您希望从哪个方面开始？比如：
1. 查看今日饮食建议
2. 了解您的营养需求
3. 分析特定食物的营养价值
4. 解答营养相关问题

请问您想了解什么呢？`;

    addMessage('ai', welcomeMessage);
}

// 获取目标标签
function getGoalLabel(goal) {
    const goals = {
        'weight-loss': '减脂瘦身',
        'muscle-gain': '增肌塑形',
        'weight-maintenance': '维持体重',
        'healthy-diet': '健康饮食',
        'blood-sugar': '血糖控制',
        'weight-gain': '增重'
    };
    return goals[goal] || goal;
}

// 处理发送消息
function handleSendMessage() {
    const message = chatInput.value.trim();
    if (!message || isWaitingForResponse) return;

    // 添加用户消息
    addMessage('user', message);
    chatInput.value = '';

    // 设置等待状态
    setWaitingState(true);

    // 模拟AI响应（实际项目中这里会调用AI API）
    setTimeout(() => {
        const aiResponse = generateAIResponse(message);
        addMessage('ai', aiResponse);
        setWaitingState(false);
    }, 1500);
}

// 生成AI响应（模拟实现）
function generateAIResponse(userMessage) {
    // 这里是简化的响应逻辑
    // 在实际项目中，您需要调用真实的AI API

    const lowerMessage = userMessage.toLowerCase();

    // 基于关键词的简单响应
    if (lowerMessage.includes('饮食') || lowerMessage.includes('吃') || lowerMessage.includes('食谱')) {
        return generateDietPlan();
    } else if (lowerMessage.includes('营养') || lowerMessage.includes('需求')) {
        return generateNutritionInfo();
    } else if (lowerMessage.includes('分析') || lowerMessage.includes('热量')) {
        return generateAnalysis();
    } else {
        return generateGeneralResponse();
    }
}

// 生成饮食计划
function generateDietPlan() {
    const calorieNeeds = calculateCalorieNeeds();

    return `根据您的情况，我为您制定了以下饮食建议：

## 每日热量需求：${calorieNeeds}千卡

### 今日三餐建议：

**早餐（约${Math.round(calorieNeeds * 0.3)}千卡）**
- 燕麦粥：50g燕麦片 + 200ml低脂牛奶
- 水煮蛋：1个
- 水果：1个苹果或香蕉

**午餐（约${Math.round(calorieNeeds * 0.4)}千卡）**
- 主食：糙米饭150g（熟重）
- 蛋白质：鸡胸肉100g或鱼肉120g
- 蔬菜：西兰花、胡萝卜等混合蔬菜200g

**晚餐（约${Math.round(calorieNeeds * 0.3)}千卡）**
- 主食：红薯150g或全麦面包2片
- 蛋白质：豆腐100g或瘦肉80g
- 蔬菜：绿叶蔬菜沙拉一份

**加餐建议（可选）**
- 坚果：一小把（约15g）
- 酸奶：无糖酸奶150g

请注意，我是AI营养师，我的建议不能替代执业医师或临床营养师的面对面诊断。如有任何健康问题，请咨询专业人士。

您觉得这个饮食计划如何？有什么需要调整的地方吗？`;
}

// 计算热量需求
function calculateCalorieNeeds() {
    if (!userProfile) return 2000;

    // 基础代谢率（Harris-Benedict公式）
    let bmr;
    if (userProfile.gender === 'male') {
        bmr = 88.362 + (13.397 * userProfile.weight) + (4.799 * userProfile.height) - (5.677 * userProfile.age);
    } else {
        bmr = 447.593 + (9.247 * userProfile.weight) + (3.098 * userProfile.height) - (4.330 * userProfile.age);
    }

    // 活动系数
    const activityFactors = {
        'sedentary': 1.2,
        'light': 1.375,
        'moderate': 1.55,
        'active': 1.725,
        'very-active': 1.9
    };

    const tdee = bmr * (activityFactors[userProfile.activity] || 1.2);

    // 根据目标调整
    const goalAdjustments = {
        'weight-loss': -500,
        'weight-gain': +500,
        'muscle-gain': +300,
        'weight-maintenance': 0,
        'healthy-diet': 0,
        'blood-sugar': -200
    };

    return Math.round(tdee + (goalAdjustments[userProfile.goal] || 0));
}

// 生成营养信息
function generateNutritionInfo() {
    const proteinNeeds = Math.round(userProfile.weight * 1.2); // 每公斤体重1.2g蛋白质
    const waterNeeds = Math.round(userProfile.weight * 35); // 每公斤体重35ml水

    return `根据您的身体状况，以下是个性化的营养建议：

## 宏量营养素建议：
- **蛋白质**：${proteinNeeds}g/天（约占总热量的15-20%）
- **碳水化合物**：占总热量的45-65%
- **脂肪**：占总热量的20-35%

## 微量营养素重点：
- **钙质**：每日1000-1200mg（奶制品、豆制品、绿叶蔬菜）
- **铁质**：每日男性8mg，女性18mg（红肉、菠菜、豆类）
- **维生素D**：每日600-800IU（阳光、鱼类、强化食品）
- **膳食纤维**：每日25-30g（全谷物、蔬菜、水果）

## 水分补充：
建议每日饮水量：${waterNeeds}ml（约${Math.round(waterNeeds/250)}杯）

## 进食时间建议：
- 规律三餐，避免暴饮暴食
- 睡前2-3小时避免大量进食
- 运动前后合理安排营养补充

您还想了解哪方面的营养知识呢？`;
}

// 生成分析响应
function generateAnalysis() {
    return `为了帮您分析营养摄入，请告诉我您今天吃了什么食物以及大概的份量。

例如：
- 早餐：一碗燕麦粥，一个鸡蛋，一杯牛奶
- 午餐：一份鸡胸肉沙拉，一碗米饭
- 晚餐：清蒸鱼，炒青菜，半个红薯
- 加餐：一个苹果，一把坚果

我会帮您分析：
✓ 总热量摄入
✓ 蛋白质、碳水、脂肪的比例
✓ 主要维生素和矿物质的含量
✓ 与您营养需求的对比分析

请详细描述一下您的饮食情况吧！`;
}

// 生成一般响应
function generateGeneralResponse() {
    return `我是AI营养师小膳，很高兴为您服务！

我可以为您提供以下帮助：

🥗 **个性化饮食方案** - 根据您的身体状况和目标制定专属营养计划

🔍 **营养分析** - 分析您摄入的食物热量和营养成分

📚 **营养知识解答** - 解答各种营养学问题，破除营养误区

💪 **运动营养指导** - 提供运动前后的营养补充建议

📈 **长期跟踪陪伴** - 帮助您建立健康的饮食习惯

请告诉我您具体想了解什么，比如：
- "我想减重，应该怎么吃？"
- "帮我分析一下今天的营养摄入"
- "什么是优质蛋白质？"
- "运动前后应该吃什么？"

您有什么问题都可以问我哦！`;
}

// 添加消息到聊天界面
function addMessage(type, content) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${type}-message`;

    const avatar = document.createElement('div');
    avatar.className = 'avatar-small';
    avatar.textContent = type === 'user' ? '👤' : '👩‍⚕️';

    const messageContent = document.createElement('div');
    messageContent.className = 'message-content';

    // 处理换行和格式
    const formattedContent = content
        .replace(/\n/g, '<br>')
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        .replace(/\*(.*?)\*/g, '<em>$1</em>')
        .replace(/✓/g, '✅');

    messageContent.innerHTML = `<p>${formattedContent}</p>`;

    messageDiv.appendChild(avatar);
    messageDiv.appendChild(messageContent);

    chatMessages.appendChild(messageDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;

    // 保存到历史记录
    chatHistory.push({ type, content, timestamp: new Date().toISOString() });
    saveChatHistory();
}

// 设置等待状态
function setWaitingState(waiting) {
    isWaitingForResponse = waiting;
    sendButton.disabled = waiting;
    chatInput.disabled = waiting;

    if (waiting) {
        // 显示输入指示器
        const typingDiv = document.createElement('div');
        typingDiv.className = 'message ai-message typing-indicator-message';
        typingDiv.innerHTML = `
            <div class="avatar-small">👩‍⚕️</div>
            <div class="message-content">
                <div class="typing-indicator">
                    <span></span>
                    <span></span>
                    <span></span>
                </div>
            </div>
        `;
        typingDiv.id = 'typing-indicator';
        chatMessages.appendChild(typingDiv);
        chatMessages.scrollTop = chatMessages.scrollHeight;
    } else {
        // 移除输入指示器
        const indicator = document.getElementById('typing-indicator');
        if (indicator) {
            indicator.remove();
        }
    }
}

// 初始化聊天
function initializeChat() {
    if (userProfile) {
        loadChatHistory();
    }
}

// 保存聊天历史
function saveChatHistory() {
    localStorage.setItem('chatHistory', JSON.stringify(chatHistory));
}

// 加载聊天历史
function loadChatHistory() {
    const savedHistory = localStorage.getItem('chatHistory');
    if (savedHistory) {
        chatHistory = JSON.parse(savedHistory);
        // 恢复最近的几条消息
        const recentMessages = chatHistory.slice(-10);
        recentMessages.forEach(msg => {
            if (msg.type !== 'system') {
                addMessage(msg.type, msg.content);
            }
        });
    }
}

// 显示通知
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        background: ${type === 'success' ? '#4CAF50' : '#2196F3'};
        color: white;
        padding: 16px 24px;
        border-radius: 8px;
        box-shadow: 0 4px 6px rgba(0,0,0,0.1);
        z-index: 10000;
        animation: slideIn 0.3s ease;
    `;

    document.body.appendChild(notification);

    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => {
            notification.remove();
        }, 300);
    }, 3000);
}

// 滚动到指定区域
function scrollToSection(sectionId) {
    const section = document.getElementById(sectionId);
    if (section) {
        section.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
        });
    }
}

// 营养知识库内容
const knowledgeContent = {
    'basic-nutrients': {
        title: '基础营养素',
        content: `
            <h3>基础营养素详解</h3>

            <h4>1. 蛋白质</h4>
            <p><strong>作用：</strong>构建和修复组织，制造酶和激素，维持免疫功能</p>
            <p><strong>推荐摄入：</strong>成人每公斤体重0.8-1.2g</p>
            <p><strong>优质来源：</strong>鸡蛋、鱼类、瘦肉、豆类、奶制品</p>

            <h4>2. 碳水化合物</h4>
            <p><strong>作用：</strong>主要能量来源，维持大脑功能</p>
            <p><strong>推荐摄入：</strong>占总热量的45-65%</p>
            <p><strong>优质来源：</strong>全谷物、蔬菜、水果、豆类</p>

            <h4>3. 脂肪</h4>
            <p><strong>作用：</strong>储存能量，保护器官，帮助吸收脂溶性维生素</p>
            <p><strong>推荐摄入：</strong>占总热量的20-35%</p>
            <p><strong>优质来源：</strong>坚果、鳄梨、橄榄油、鱼类</p>

            <h4>4. 维生素</h4>
            <p>分为脂溶性和水溶性两类，参与各种代谢过程</p>

            <h4>5. 矿物质</h4>
            <p>钙、铁、锌、镁等，维持骨骼健康、血液功能等</p>

            <h4>6. 水</h4>
            <p><strong>作用：</strong>运输营养，调节体温，排除废物</p>
            <p><strong>推荐摄入：</strong>成年男性2.5-3L，女性2-2.5L</p>
        `
    },
    'food-pairing': {
        title: '食物搭配',
        content: `
            <h3>科学食物搭配指南</h3>

            <h4>蛋白质搭配原则</h4>
            <ul>
                <li><strong>完全蛋白质：</strong>动物性食物（肉、蛋、奶）</li>
                <li><strong>不完全蛋白质：</strong>植物性食物需要互补搭配</li>
                <li><strong>谷物+豆类：</strong>米饭配豆类，面食配扁豆</li>
            </ul>

            <h4>铁质吸收搭配</h4>
            <ul>
                <li><strong>植物铁：</strong>搭配维生素C丰富的食物</li>
                <li><strong>示例：</strong>菠菜配柠檬汁，豆类配番茄</li>
                <li><strong>避免：</strong>同时摄入茶、咖啡（影响吸收）</li>
            </ul>

            <h4>钙质搭配</h4>
            <ul>
                <li><strong>维生素D：</strong>促进钙吸收</li>
                <li><strong>示例：</strong>奶制品配晒太阳，鱼类配绿叶蔬菜</li>
                <li><strong>避免：</strong>过量咖啡因和钠</li>
            </ul>

            <h4>抗氧化剂搭配</h4>
            <ul>
                <li><strong>多彩蔬菜：</strong>不同颜色提供不同抗氧化剂</li>
                <li><strong>健康脂肪：</strong>帮助吸收脂溶性维生素</li>
                <li><strong>示例：</strong>沙拉配橄榄油，胡萝卜配坚果</li>
            </ul>
        `
    },
    'sports-nutrition': {
        title: '运动营养',
        content: `
            <h3>运动营养完全指南</h3>

            <h4>运动前营养（提前1-3小时）</h4>
            <ul>
                <li><strong>碳水化合物：</strong>提供易消化的能量</li>
                <li><strong>避免：</strong>高脂肪、高纤维食物</li>
                <li><strong>推荐：</strong>香蕉、燕麦粥、全麦面包</li>
                <li><strong>份量：</strong>30-60g碳水化合物</li>
            </ul>

            <h4>运动中补充（超过1小时）</h4>
            <ul>
                <li><strong>电解质饮料：</strong>补充流失的钠和钾</li>
                <li><strong>碳水化合物：</strong>每小时30-60g</li>
                <li><strong>水分：</strong>每15-20分钟150-200ml</li>
                <li><strong>避免：</strong>高浓度糖分饮料</li>
            </ul>

            <h4>运动后恢复（30分钟-2小时内）</h4>
            <ul>
                <li><strong>蛋白质：碳水 = 1:3-4</strong></li>
                <li><strong>蛋白质：</strong>20-30g促进肌肉修复</li>
                <li><strong>碳水化合物：</strong>补充糖原储备</li>
                <li><strong>推荐：</strong>巧克力牛奶、蛋白粉配香蕉</li>
            </ul>

            <h4>不同运动类型的营养需求</h4>
            <ul>
                <li><strong>耐力运动：</strong>高碳水化合物，适量蛋白质</li>
                <li><strong>力量训练：</strong>高蛋白质，充足碳水化合物</li>
                <li><strong>减脂运动：</strong>控制总热量，高蛋白质</li>
            </ul>
        `
    },
    'misconceptions': {
        title: '常见营养误区',
        content: `
            <h3>常见营养误区真相</h3>

            <h4>误区1：不吃主食就能瘦</h4>
            <p><strong>真相：</strong>完全不摄入碳水化合物会导致：</p>
            <ul>
                <li>肌肉流失，基础代谢下降</li>
                <li>注意力不集中，情绪低落</li>
                <li>容易反弹，形成易胖体质</li>
            </ul>
            <p><strong>正确做法：</strong>选择复合碳水化合物，控制份量</p>

            <h4>误区2：脂肪都是坏的</h4>
            <p><strong>真相：</strong>脂肪分好坏：</p>
            <ul>
                <li><strong>好脂肪：</strong>不饱和脂肪（坚果、橄榄油、鱼类）</li>
                <li><strong>坏脂肪：</strong>反式脂肪（加工食品）</li>
                <li><strong>适量脂肪：</strong>有助于维生素吸收和激素分泌</li>
            </ul>

            <h4>误区3：果汁和水果一样健康</h4>
            <p><strong>真相：</strong>果汁缺少：</p>
            <ul>
                <li>膳食纤维，饱腹感差</li>
                <li>部分维生素在加工中流失</li>
                <li>血糖升高更快，容易过量</li>
            </ul>

            <h4>误区4：蛋白质越多越好</h4>
            <p><strong>真相：</strong>过量蛋白质：</p>
            <ul>
                <li>增加肾脏负担</li>
                <li>可能造成钙质流失</li>
                <li>多余热量会转化为脂肪</li>
            </ul>
            <p><strong>推荐：</strong>每公斤体重1.2-1.6g</p>

            <h4>误区5：减肥就要饿肚子</h4>
            <p><strong>真相：</strong>过度节食：</p>
            <ul>
                <li>降低基础代谢</li>
                <li>流失肌肉而非脂肪</li>
                <li>营养不良，影响健康</li>
            </ul>
            <p><strong>正确做法：</strong>合理控制热量，均衡营养</p>
        `
    },
    'nutrition-labels': {
        title: '看懂营养标签',
        content: `
            <h3>如何看懂食品营养标签</h3>

            <h4>1. 关注项目</h4>
            <ul>
                <li><strong>能量/热量：</strong>每100g或每份的千卡数</li>
                <li><strong>蛋白质：</strong>含量及占营养参考值百分比</li>
                <li><strong>脂肪：</strong>总量及饱和脂肪、反式脂肪</li>
                <li><strong>碳水化合物：</strong>总量及糖含量</li>
                <li><strong>钠：</strong>盐分含量，注意控制</li>
            </ul>

            <h4>2. 营养参考值%（NRV%）</h4>
            <ul>
                <li>基于成人每天2000千卡热量需求</li>
                <li><5%：低含量</li>
                <li><15%：中等含量</li>
                <li>>20%：高含量</li>
            </ul>

            <h4>3. 重点关注</h4>
            <ul>
                <li><strong>添加糖：</strong>尽量选择无添加或低添加</li>
                <li><strong>钠含量：</strong>成人每日不超过2300mg</li>
                <li><strong>饱和脂肪：</strong>不超过总热量的10%</li>
                <li><strong>膳食纤维：</strong>越高越好</li>
            </ul>

            <h4>4. 配料表</h4>
            <ul>
                <li>按含量从高到低排列</li>
                <li>前三位代表主要成分</li>
                <li>配料越简单越好</li>
                <li>警惕添加剂和防腐剂</li>
            </ul>

            <h4>5. 份量控制</h4>
            <ul>
                <li>注意包装上的份量说明</li>
                <li>计算实际摄入量</li>
                <li>避免不知不觉中过量</li>
            </ul>
        `
    },
    'hydration': {
        title: '水分补充',
        content: `
            <h3>科学饮水指南</h3>

            <h4>1. 每日饮水量</h4>
            <ul>
                <li><strong>成年男性：</strong>2.5-3升/天</li>
                <li><strong>成年女性：</strong>2-2.5升/天</li>
                <li><strong>运动时：</strong>额外500-1000ml/小时</li>
                <li><strong>高温环境：</strong>增加500-1000ml</li>
            </ul>

            <h4>2. 最佳饮水时间</h4>
            <ul>
                <li><strong>起床后：</strong>一杯温水激活代谢</li>
                <li><strong>餐前30分钟：</strong>有助于消化</li>
                <li><strong>运动前：</strong>提前500ml</li>
                <li><strong>运动中：</strong>每15-20分钟150-200ml</li>
                <li><strong>睡前：</strong>少量避免频繁起夜</li>
            </ul>

            <h4>3. 脱水信号</h4>
            <ul>
                <li><strong>早期：</strong>口渴、尿少色深</li>
                <li><strong>中度：</strong>头晕、乏力、皮肤干燥</li>
                <li><strong>重度：</strong>意识模糊、血压下降</li>
            </ul>

            <h4>4. 水质选择</h4>
            <ul>
                <li><strong>白开水：</strong>最佳选择</li>
                <li><strong>矿泉水：</strong>补充矿物质</li>
                <li><strong>淡茶：</strong>抗氧化但影响铁吸收</li>
                <li><strong>避免：</strong>含糖饮料、过量咖啡因</li>
            </ul>

            <h4>5. 特殊情况</h4>
            <ul>
                <li><strong>生病时：</strong>增加饮水量</li>
                <li><strong>怀孕哺乳：</strong>需求量增加</li>
                <li><strong>老年人：</strong>感觉迟钝需主动饮水</li>
                <li><strong>儿童：</strong>按体重计算需求</li>
            </ul>
        `
    }
};

// 显示知识详情
function showKnowledgeDetail(topic) {
    const modal = document.getElementById('knowledgeModal');
    const modalBody = document.getElementById('modalBody');

    if (knowledgeContent[topic]) {
        modalBody.innerHTML = knowledgeContent[topic].content;
        modal.style.display = 'block';
    }
}

// 关闭模态框
function closeModal() {
    const modal = document.getElementById('knowledgeModal');
    modal.style.display = 'none';
}

// 点击模态框外部关闭
window.onclick = function(event) {
    const modal = document.getElementById('knowledgeModal');
    if (event.target === modal) {
        modal.style.display = 'none';
    }
}

// 添加动画样式
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }

    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);