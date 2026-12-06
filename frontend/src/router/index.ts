import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: HomeView,
    },
    {
      path: '/chat/:project_id',
      name: 'project-chat',
      component: () => import('../views/ChatView.vue'),
      meta: { title: '项目对话' },
    },
    {
      path: '/',
      component: () => import('../layouts/WorkspaceLayout.vue'),
      children: [
        {
          path: 'dashboard',
          name: 'dashboard',
          component: () => import('../views/workspace/DashboardHome.vue'),
          meta: { title: '首页' },
        },
        {
          path: 'resources',
          name: 'resources',
          component: () => import('../views/workspace/ResourcesView.vue'),
          meta: { title: '资源' },
        },
        {
          path: 'projects',
          name: 'projects',
          component: () => import('../views/workspace/ProjectsView.vue'),
          meta: { title: '项目' },
        },
        {
          path: 'tasks',
          name: 'tasks',
          component: () => import('../views/workspace/TasksView.vue'),
          meta: { title: '定时任务' },
        },
      ],
    },
    {
      path: '/profile',
      redirect: '/dashboard',
    },
    {
      path: '/:pathMatch(.*)*',
      redirect: '/',
    },
  ],
  scrollBehavior(to, _from, savedPosition) {
    if (savedPosition) return savedPosition
    if (to.hash) {
      return { el: to.hash, top: 84, behavior: 'smooth' }
    }
    return { top: 0 }
  },
})

router.afterEach((to) => {
  document.title = to.meta.title ? `${to.meta.title} · MetaDream 工作台` : 'MetaDream'
})

export default router
