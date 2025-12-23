<template>
  <div class="about-view">
    <!-- 关于头部 -->
    <div class="about-header">
      <div class="header-content">
        <h1 class="page-title">关于我们</h1>
        <p class="page-subtitle">分享知识，记录成长，传递价值</p>
      </div>
    </div>

    <div class="about-container">
      <!-- 博主介绍 -->
      <section class="author-section">
        <div class="author-card">
          <div class="author-avatar">
            <img :src="author.avatar" :alt="author.name" />
          </div>
          <div class="author-info">
            <h2 class="author-name">{{ author.name }}</h2>
            <p class="author-title">{{ author.title }}</p>
            <div class="author-bio">
              {{ author.bio }}
            </div>
            <div class="author-social">
              <a
                v-for="social in author.social"
                :key="social.platform"
                :href="social.url"
                target="_blank"
                :title="social.platform"
                class="social-link"
              >
                <i :class="social.icon"></i>
              </a>
            </div>
          </div>
        </div>
      </section>

      <!-- 博客介绍 -->
      <section class="blog-section">
        <div class="section-header">
          <h2 class="section-title">
            <i class="fas fa-book"></i>
            关于这个博客
          </h2>
        </div>
        
        <div class="blog-content">
          <div class="content-column">
            <h3>📝 我们的使命</h3>
            <p>{{ blogInfo.mission }}</p>
          </div>
          
          <div class="content-column">
            <h3>🎯 主要内容</h3>
            <ul>
              <li v-for="topic in blogInfo.topics" :key="topic">
                {{ topic }}
              </li>
            </ul>
          </div>
          
          <div class="content-column">
            <h3>💡 特色功能</h3>
            <ul>
              <li v-for="feature in blogInfo.features" :key="feature">
                {{ feature }}
              </li>
            </ul>
          </div>
        </div>
      </section>

      <!-- 统计数据 -->
      <section class="stats-section">
        <div class="stats-grid">
          <div class="stat-item" v-for="stat in stats" :key="stat.label">
            <div class="stat-icon">
              <i :class="stat.icon"></i>
            </div>
            <div class="stat-content">
              <h3 class="stat-value">{{ stat.value }}</h3>
              <p class="stat-label">{{ stat.label }}</p>
            </div>
          </div>
        </div>
      </section>

      <!-- 技术栈 -->
      <section class="tech-section">
        <div class="section-header">
          <h2 class="section-title">
            <i class="fas fa-code"></i>
            技术栈
          </h2>
          <p class="section-description">构建这个博客使用的技术和工具</p>
        </div>
        
        <div class="tech-grid">
          <div class="tech-card" v-for="tech in technologies" :key="tech.name">
            <div class="tech-icon">
              <i :class="tech.icon"></i>
            </div>
            <div class="tech-content">
              <h3>{{ tech.name }}</h3>
              <p>{{ tech.description }}</p>
              <div class="tech-tags">
                <span class="tag" v-for="tag in tech.tags" :key="tag">
                  {{ tag }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- 联系信息 -->
      <section class="contact-section">
        <div class="contact-card">
          <div class="contact-header">
            <h2 class="contact-title">📬 联系我们</h2>
            <p class="contact-description">欢迎交流合作，提出建议或反馈问题</p>
          </div>
          
          <div class="contact-methods">
            <div class="contact-method">
              <i class="fas fa-envelope"></i>
              <div class="method-content">
                <h3>电子邮件</h3>
                <a :href="`mailto:${contactInfo.email}`">{{ contactInfo.email }}</a>
              </div>
            </div>
            
            <div class="contact-method">
              <i class="fab fa-github"></i>
              <div class="method-content">
                <h3>GitHub</h3>
                <a :href="contactInfo.github" target="_blank">访问仓库</a>
              </div>
            </div>
            
            <div class="contact-method">
              <i class="fas fa-tachometer-alt"></i>
              <div class="method-content">
                <h3>留言板</h3>
                <router-link to="/contact">前往留言</router-link>
              </div>
            </div>
          </div>
          
          <div class="contact-note">
            <p>📋 通常我会在 24 小时内回复邮件，感谢您的耐心等待。</p>
          </div>
        </div>
      </section>

      <!-- 致谢 -->
      <section class="thanks-section">
        <div class="thanks-content">
          <h2>🙏 致谢</h2>
          <p>感谢所有支持这个博客的朋友们，特别感谢开源社区的贡献者们，是你们让这个世界变得更美好。</p>
          <p>如果你喜欢这个博客，欢迎分享给更多的朋友，或者给项目点个 ⭐️。</p>
          <a :href="contactInfo.github" target="_blank" class="star-btn">
            <i class="fas fa-star"></i>
            给项目点赞
          </a>
        </div>
      </section>
    </div>
  </div>
</template>

<script>
export default {
  name: 'AboutView',
  setup() {
    // 博主信息
    const author = {
      name: '博主',
      title: '全栈开发者 & 技术博主',
      avatar: '/images/default-avatar.png',
      bio: '热爱技术，热衷于分享编程知识和开发经验。有多年的Web开发经验，专注于前端框架、Node.js和后端架构。相信技术改变世界，持续学习，不断进步。',
      social: [
      { platform: 'GitHub', icon: 'fab fa-github', url: 'https://github.com' },
      { platform: 'Twitter', icon: 'fab fa-twitter', url: 'https://twitter.com' },
      { platform: '知乎', icon: 'fab fa-zhihu', url: 'https://zhihu.com' },
      { platform: 'b站', icon: 'fab fa-bilibili', url: 'https://bilibili.com' }
      ]
    }

    // 博客信息
    const blogInfo = {
      mission: '致力于分享高质量的技术文章和开发经验，帮助开发者提升技能、解决问题。我们相信知识的分享可以创造更大的价值。',
      topics: [
        '前端开发 (Vue, React, JavaScript)',
        '后端技术 (Node.js, 数据库, API设计)',
        '编程算法和数据结构',
        '开发工具和效率提升',
        '技术趋势和行业动态'
      ],
      features: [
        '响应式设计，支持移动端',
        '代码高亮和语法提示',
        '文章评论和互动',
        '文章搜索和分类',
        'RSS订阅和邮件通知'
      ]
    }

    // 统计数据
    const stats = [
      { icon: 'fas fa-file-text', value: '150+', label: '技术文章' },
      { icon: 'fas fa-eye', value: '10万+', label: '累计阅读' },
      { icon: 'fas fa-user', value: '500+', label: '订阅用户' },
      { icon: 'fas fa-heart', value: '1000+', label: '点赞收藏' }
    ]

    // 技术栈
    const technologies = [
      {
        name: 'Vue 3',
        icon: 'fas fa-file',
        description: '现代化的前端框架，用于构建用户界面',
        tags: ['响应式', '组合式API', 'TypeScript']
      },
      {
        name: 'Node.js',
        icon: 'fas fa-server',
        description: 'JavaScript运行时环境，用于后端服务',
        tags: ['Express', 'API', '服务器']
      },
      {
        name: 'MongoDB',
        icon: 'fas fa-database',
        description: 'NoSQL数据库，存储博客数据',
        tags: ['文档数据库', '高性能', '灵活']
      },
      {
        name: 'Tailwind CSS',
        icon: 'fas fa-palette',
        description: '实用优先的CSS框架',
        tags: ['响应式', '定制化', '高效']
      }
    ]

    // 联系信息
    const contactInfo = {
      email: 'hello@example.com',
      github: 'https://github.com/yourusername/blog'
    }

    return {
      author,
      blogInfo,
      stats,
      technologies,
      contactInfo
    }
  }
}
</script>

<style scoped>
.about-view {
  min-height: 100vh;
  background: var(--bg-secondary);
}

.about-header {
  background: linear-gradient(135deg, var(--primary-color), var(--secondary-color));
  color: white;
  padding: 80px 20px;
  text-align: center;
  margin-bottom: 40px;
}

.header-content {
  max-width: 800px;
  margin: 0 auto;
}

.page-title {
  font-size: 3rem;
  font-weight: 700;
  margin-bottom: 16px;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.2);
}

.page-subtitle {
  font-size: 1.2rem;
  opacity: 0.9;
  max-width: 600px;
  margin: 0 auto;
}

.about-container {
  max-width: 1000px;
  margin: 0 auto;
  padding: 0 20px 40px;
}

/* 博主介绍 */
.author-section {
  margin-bottom: 60px;
}

.author-card {
  display: flex;
  align-items: center;
  gap: 40px;
  background: var(--bg-card);
  border-radius: 20px;
  padding: 40px;
  border: 1px solid var(--border-color);
  box-shadow: var(--shadow-lg);
}

.author-avatar {
  flex-shrink: 0;
  width: 200px;
  height: 200px;
  border-radius: 50%;
  overflow: hidden;
  border: 4px solid var(--primary-light);
}

.author-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.author-info {
  flex: 1;
}

.author-name {
  font-size: 2.5rem;
  font-weight: 700;
  color: var(--text-primary);
  margin: 0 0 8px 0;
}

.author-title {
  font-size: 1.2rem;
  color: var(--primary-color);
  font-weight: 500;
  margin: 0 0 24px 0;
}

.author-bio {
  color: var(--text-secondary);
  line-height: 1.8;
  font-size: 1.1rem;
  margin-bottom: 30px;
}

.author-social {
  display: flex;
  gap: 16px;
}

.social-link {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 48px;
  height: 48px;
  background: var(--bg-secondary);
  border-radius: 12px;
  color: var(--text-secondary);
  text-decoration: none;
  font-size: 1.3rem;
  transition: all 0.3s ease;
}

.social-link:hover {
  background: var(--primary-color);
  color: white;
  transform: translateY(-4px);
}

/* 博客介绍 */
.blog-section {
  margin-bottom: 60px;
}

.section-header {
  text-align: center;
  margin-bottom: 40px;
}

.section-title {
  font-size: 2rem;
  font-weight: 700;
  color: var(--text-primary);
  margin: 0 0 12px 0;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
}

.section-title i {
  color: var(--primary-color);
}

.section-description {
  color: var(--text-secondary);
  font-size: 1.1rem;
}

.blog-content {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 40px;
}

.content-column h3 {
  font-size: 1.5rem;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0 0 20px 0;
  display: flex;
  align-items: center;
  gap: 8px;
}

.content-column p {
  color: var(--text-secondary);
  line-height: 1.8;
  margin: 0 0 20px 0;
}

.content-column ul {
  list-style: none;
  padding: 0;
  margin: 0;
}

.content-column li {
  color: var(--text-secondary);
  margin-bottom: 12px;
  position: relative;
  padding-left: 24px;
  line-height: 1.6;
}

.content-column li::before {
  content: '✓';
  color: var(--primary-color);
  position: absolute;
  left: 0;
  font-weight: bold;
}

/* 统计数据 */
.stats-section {
  margin-bottom: 60px;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 30px;
}

.stat-item {
  background: var(--bg-card);
  border-radius: 16px;
  padding: 30px;
  border: 1px solid var(--border-color);
  display: flex;
  align-items: center;
  gap: 20px;
  transition: all 0.3s ease;
}

.stat-item:hover {
  transform: translateY(-8px);
  box-shadow: var(--shadow-lg);
  border-color: var(--primary-color);
}

.stat-icon {
  width: 60px;
  height: 60px;
  background: var(--primary-light);
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.stat-icon i {
  font-size: 2rem;
  color: var(--primary-color);
}

.stat-value {
  font-size: 2rem;
  font-weight: 700;
  color: var(--text-primary);
  margin: 0 0 4px 0;
}

.stat-label {
  color: var(--text-secondary);
  font-size: 1rem;
  margin: 0;
}

/* 技术栈 */
.tech-section {
  margin-bottom: 60px;
}

.tech-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 30px;
}

.tech-card {
  background: var(--bg-card);
  border-radius: 16px;
  padding: 30px;
  border: 1px solid var(--border-color);
  transition: all 0.3s ease;
}

.tech-card:hover {
  transform: translateY(-8px);
  box-shadow: var(--shadow-lg);
  border-color: var(--primary-color);
}

.tech-icon {
  width: 60px;
  height: 60px;
  background: var(--primary-light);
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 20px;
}

.tech-icon i {
  font-size: 2rem;
  color: var(--primary-color);
}

.tech-content h3 {
  font-size: 1.5rem;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0 0 12px 0;
}

.tech-content p {
  color: var(--text-secondary);
  line-height: 1.6;
  margin: 0 0 20px 0;
}

.tech-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.tag {
  padding: 4px 12px;
  background: var(--bg-tag);
  color: var(--text-secondary);
  border-radius: 20px;
  font-size: 0.85rem;
}

/* 联系信息 */
.contact-section {
  margin-bottom: 60px;
}

.contact-card {
  background: var(--bg-card);
  border-radius: 20px;
  padding: 40px;
  border: 1px solid var(--border-color);
  text-align: center;
}

.contact-header {
  margin-bottom: 40px;
}

.contact-title {
  font-size: 2.2rem;
  font-weight: 700;
  color: var(--text-primary);
  margin: 0 0 12px 0;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
}

.contact-description {
  color: var(--text-secondary);
  font-size: 1.1rem;
}

.contact-methods {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 30px;
  margin-bottom: 40px;
}

.contact-method {
  display: flex;
  align-items: center;
  gap: 20px;
  padding: 20px;
  background: var(--bg-secondary);
  border-radius: 12px;
  transition: all 0.2s ease;
}

.contact-method:hover {
  background: var(--bg-hover);
}

.contact-method i {
  font-size: 2rem;
  color: var(--primary-color);
}

.method-content h3 {
  font-size: 1.2rem;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0 0 4px 0;
  text-align: left;
}

.method-content a {
  color: var(--primary-color);
  text-decoration: none;
  font-size: 1rem;
}

.method-content a:hover {
  text-decoration: underline;
}

.contact-note {
  padding: 20px;
  background: var(--primary-light);
  border-radius: 12px;
  color: var(--primary-dark);
}

.contact-note p {
  margin: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

/* 致谢 */
.thanks-section {
  text-align: center;
}

.thanks-content {
  background: var(--bg-card);
  border-radius: 20px;
  padding: 40px;
  border: 1px solid var(--border-color);
}

.thanks-content h2 {
  font-size: 2rem;
  font-weight: 700;
  color: var(--text-primary);
  margin: 0 0 20px 0;
}

.thanks-content p {
  color: var(--text-secondary);
  line-height: 1.8;
  margin-bottom: 20px;
  font-size: 1.1rem;
}

.star-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 12px 30px;
  background: linear-gradient(135deg, var(--primary-color), var(--secondary-color));
  color: white;
  border-radius: 8px;
  text-decoration: none;
  font-weight: 600;
  transition: all 0.3s ease;
}

.star-btn:hover {
  transform: translateY(-4px);
  box-shadow: var(--shadow-lg);
}

/* 响应式设计 */
@media (max-width: 768px) {
  .about-header {
    padding: 60px 20px;
  }

  .page-title {
    font-size: 2.2rem;
  }

  .about-container {
    padding: 0 16px 30px;
  }

  .author-card {
    flex-direction: column;
    text-align: center;
    gap: 30px;
    padding: 30px;
  }

  .author-avatar {
    width: 150px;
    height: 150px;
  }

  .author-name {
    font-size: 2rem;
  }

  .author-bio {
    font-size: 1rem;
  }

  .section-title {
    font-size: 1.8rem;
  }

  .blog-content {
    grid-template-columns: 1fr;
    gap: 30px;
  }

  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }

  .tech-grid {
    grid-template-columns: 1fr;
  }

  .contact-methods {
    grid-template-columns: 1fr;
  }

  .contact-card {
    padding: 30px;
  }

  .contact-title {
    font-size: 1.8rem;
  }
}

@media (max-width: 480px) {
  .page-title {
    font-size: 1.8rem;
  }

  .author-name {
    font-size: 1.8rem;
  }

  .stats-grid {
    grid-template-columns: 1fr;
  }

  .stat-item {
    padding: 20px;
  }

  .tech-card {
    padding: 20px;
  }

  .thanks-content {
    padding: 30px 20px;
  }
}
</style>