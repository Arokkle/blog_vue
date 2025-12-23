import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '../store/authStore'

// 前台页面
const HomeView = () => import('../views/front/HomeView.vue')
const ArticleListView = () => import('../views/front/ArticleListView.vue')
const ArticleDetailView = () => import('../views/front/ArticleDetailView.vue')
const CategoryView = () => import('../views/front/CategoryView.vue')
const TagView = () => import('../views/front/TagView.vue')
const SearchView = () => import('../views/front/SearchView.vue')
const AboutView = () => import('../views/front/AboutView.vue')
const ContactView = () => import('../views/front/ContactView.vue')

// 认证页面
const LoginView = () => import('../views/auth/LoginView.vue')
const RegisterView = () => import('../views/auth/RegisterView.vue')
const ForgotPasswordView = () => import('../views/auth/ForgotPasswordView.vue')

// 后台页面
const AdminLayout = () => import('../views/admin/AdminLayout.vue')
const DashboardView = () => import('../views/admin/DashboardView.vue')
const ArticleListAdmin = () => import('../views/admin/articles/ArticleListView.vue')
const ArticleCreateView = () => import('../views/admin/articles/ArticleCreateView.vue')
const ArticleEditView = () => import('../views/admin/articles/ArticleEditView.vue')
const CommentListView = () => import('../views/admin/comments/CommentListView.vue')
const CategoryListView = () => import('../views/admin/categories/CategoryListView.vue')
const MediaListView = () => import('../views/admin/media/MediaListView.vue')
const SettingsView = () => import('../views/admin/settings/SettingsView.vue')
const ProfileView = () => import('../views/admin/ProfileView.vue')

const routes = [
  // 前台路由
  {
    path: '/',
    name: 'Home',
    component: HomeView,
    meta: { title: '首页' }
  },
  {
    path: '/articles',
    name: 'ArticleList',
    component: ArticleListView,
    meta: { title: '文章列表' }
  },
  {
    path: '/articles/:id(\\d+)',
    name: 'ArticleDetail',
    component: ArticleDetailView,
    meta: { title: '文章详情' },
    props: true
  },
  {
    path: '/categories/:id?',
    name: 'Category',
    component: CategoryView,
    meta: { title: '分类' },
    props: true
  },
  {
    path: '/tags/:tag',
    name: 'Tag',
    component: TagView,
    meta: { title: '标签' },
    props: true
  },
  {
    path: '/search',
    name: 'Search',
    component: SearchView,
    meta: { title: '搜索' }
  },
  {
    path: '/about',
    name: 'About',
    component: AboutView,
    meta: { title: '关于' }
  },
  {
    path: '/contact',
    name: 'Contact',
    component: ContactView,
    meta: { title: '联系' }
  },
  
  // 认证路由
  {
    path: '/login',
    name: 'Login',
    component: LoginView,
    meta: { 
      title: '登录',
      hideHeader: true,
      hideFooter: true
    }
  },
  {
    path: '/register',
    name: 'Register',
    component: RegisterView,
    meta: { 
      title: '注册',
      hideHeader: true,
      hideFooter: true
    }
  },
  {
    path: '/forgot-password',
    name: 'ForgotPassword',
    component: ForgotPasswordView,
    meta: { 
      title: '重置密码',
      hideHeader: true,
      hideFooter: true
    }
  },
  
  // 后台路由
  {
    path: '/admin',
    name: 'Admin',
    component: AdminLayout,
    meta: { 
      requiresAuth: true,
      hideHeader: true,
      hideFooter: true
    },
    children: [
      {
        path: '',
        name: 'Dashboard',
        component: DashboardView,
        meta: { title: '控制台' }
      },
      {
        path: 'articles',
        name: 'ArticleListAdmin',
        component: ArticleListAdmin,
        meta: { title: '文章管理' }
      },
      {
        path: 'articles/create',
        name: 'ArticleCreate',
        component: ArticleCreateView,
        meta: { title: '发布文章' }
      },
      {
        path: 'articles/edit/:id',
        name: 'ArticleEdit',
        component: ArticleEditView,
        meta: { title: '编辑文章' },
        props: true
      },
      {
        path: 'comments',
        name: 'CommentList',
        component: CommentListView,
        meta: { title: '评论管理' }
      },
      {
        path: 'categories',
        name: 'CategoryList',
        component: CategoryListView,
        meta: { title: '分类管理' }
      },
      {
        path: 'media',
        name: 'MediaList',
        component: MediaListView,
        meta: { title: '媒体管理' }
      },
      {
        path: 'settings',
        name: 'Settings',
        component: SettingsView,
        meta: { title: '系统设置' }
      },
      {
        path: 'profile',
        name: 'Profile',
        component: ProfileView,
        meta: { title: '个人资料' }
      }
    ]
  },
  
  // 404页面
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    redirect: '/'
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) {
      return savedPosition
    } else {
      return { top: 0 }
    }
  }
})

export default router