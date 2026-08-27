#!/usr/bin/env node
const fs = require('fs');
const path = require('path');

// ─────────────────────────────────────────────────────────────
// 1. Update translations.json
// ─────────────────────────────────────────────────────────────
const transPath = path.join(__dirname, 'src', 'translations.json');
const translations = JSON.parse(fs.readFileSync(transPath, 'utf8'));

const authKeys = {
  ES: {
    "auth_login_welcome": "Hola de nuevo 👋",
    "auth_register_welcome": "¡Únete al Metro! 🚇",
    "auth_login_subtitle": "Ingresa tus datos",
    "auth_register_subtitle": "Crea tu cuenta gratuita",
    "auth_fullname_placeholder": "Nombre completo *",
    "auth_email_placeholder": "Correo electrónico *",
    "auth_password_placeholder": "Contraseña *",
    "auth_submit_login": "Entrar",
    "auth_submit_register": "Registrarme",
    "auth_err_email": "Ingresa un correo válido con @",
    "auth_err_password": "La contraseña no puede estar vacía",
    "auth_err_name": "El nombre no puede estar vacío",
    "auth_is_required": "es obligatorio"
  },
  EN: {
    "auth_login_welcome": "Welcome Back 👋",
    "auth_register_welcome": "Join the Metro! 🚇",
    "auth_login_subtitle": "Enter your details",
    "auth_register_subtitle": "Create your free account",
    "auth_fullname_placeholder": "Full name *",
    "auth_email_placeholder": "Email address *",
    "auth_password_placeholder": "Password *",
    "auth_submit_login": "Sign In",
    "auth_submit_register": "Register",
    "auth_err_email": "Enter a valid email with @",
    "auth_err_password": "Password cannot be empty",
    "auth_err_name": "Name cannot be empty",
    "auth_is_required": "is required"
  },
  PT: {
    "auth_login_welcome": "Bem-vindo de volta 👋",
    "auth_register_welcome": "Junte-se ao Metrô! 🚇",
    "auth_login_subtitle": "Insira seus dados",
    "auth_register_subtitle": "Crie sua conta gratuita",
    "auth_fullname_placeholder": "Nome completo *",
    "auth_email_placeholder": "E-mail *",
    "auth_password_placeholder": "Senha *",
    "auth_submit_login": "Entrar",
    "auth_submit_register": "Registrar-se",
    "auth_err_email": "Insira um e-mail válido com @",
    "auth_err_password": "A senha não pode estar vazia",
    "auth_err_name": "O nome não pode estar vazio",
    "auth_is_required": "é obrigatório"
  },
  ZH: {
    "auth_login_welcome": "欢迎回来 👋",
    "auth_register_welcome": "加入地铁！ 🚇",
    "auth_login_subtitle": "输入您的详细信息",
    "auth_register_subtitle": "创建您的免费账户",
    "auth_fullname_placeholder": "全名 *",
    "auth_email_placeholder": "电子邮件 *",
    "auth_password_placeholder": "密码 *",
    "auth_submit_login": "登录",
    "auth_submit_register": "注册",
    "auth_err_email": "请输入包含 @ 的有效邮箱",
    "auth_err_password": "密码不能为空",
    "auth_err_name": "姓名不能为空",
    "auth_is_required": "是必填的"
  }
};

Object.keys(authKeys).forEach(lang => {
  if (translations[lang]) {
    Object.assign(translations[lang], authKeys[lang]);
  }
});

fs.writeFileSync(transPath, JSON.stringify(translations, null, 2), 'utf8');
console.log('Successfully updated translations.json with auth screen localized keys.');
