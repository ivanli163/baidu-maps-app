/**
 * Cloudflare Pages Functions Middleware
 * 这个文件让 Pages 项目支持环境变量
 * 即使不使用，也能让 Pages 识别为 Functions 项目
 */

export async function onRequest(context) {
  // 这个函数让 Pages 项目支持环境变量
  // 即使不使用，也能让 Pages 识别为 Functions 项目
  return context.next();
}
