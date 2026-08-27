#!/usr/bin/env node
const fs = require('fs');
const path = require('path');

const transPath = path.join(__dirname, 'src', 'translations.json');
const translations = JSON.parse(fs.readFileSync(transPath, 'utf8'));

// Keys missing/to-update per language
const newKeys = {
  ES: {
    "auth_fullname_label": "Nombre completo",
    "auth_email_label": "Correo electrónico",
    "auth_password_label": "Contraseña",
    "auth_confirm_password_label": "Confirmar contraseña",
    "auth_confirm_password_placeholder": "Repite tu contraseña *",
    "auth_google_action": "Continuar con Google",
    "auth_forgot_password": "¿Olvidaste tu contraseña?",
    "reg_captcha_verifying": "Verificando...",
    "auth_err_password_short": "La contraseña debe tener al menos 6 caracteres",
    "auth_err_password_mismatch": "Las contraseñas no coinciden",
    "auth_err_invalid_credentials": "Correo electrónico o contraseña incorrectos",
    "auth_success_registered": "¡Registro exitoso! Bienvenido al Metro 🚇"
  },
  EN: {
    "auth_fullname_label": "Full name",
    "auth_email_label": "Email address",
    "auth_password_label": "Password",
    "auth_confirm_password_label": "Confirm password",
    "auth_confirm_password_placeholder": "Repeat your password *",
    "auth_google_action": "Continue with Google",
    "auth_forgot_password": "Forgot your password?",
    "reg_captcha_verifying": "Verifying...",
    "auth_err_password_short": "Password must be at least 6 characters long",
    "auth_err_password_mismatch": "Passwords do not match",
    "auth_err_invalid_credentials": "Invalid email or password",
    "auth_success_registered": "Registration successful! Welcome to the Metro 🚇"
  },
  PT: {
    "auth_fullname_label": "Nome completo",
    "auth_email_label": "Endereço de e-mail",
    "auth_password_label": "Senha",
    "auth_confirm_password_label": "Confirmar senha",
    "auth_confirm_password_placeholder": "Repita sua senha *",
    "auth_google_action": "Continuar com o Google",
    "auth_forgot_password": "Esqueceu sua senha?",
    "reg_captcha_verifying": "Verificando...",
    "auth_err_password_short": "A senha deve ter pelo menos 6 caracteres",
    "auth_err_password_mismatch": "As senhas não coincidem",
    "auth_err_invalid_credentials": "E-mail ou senha incorretos",
    "auth_success_registered": "Registro realizado com sucesso! Bem-vindo ao Metrô 🚇"
  },
  ZH: {
    "auth_fullname_label": "全名",
    "auth_email_label": "电子邮件地址",
    "auth_password_label": "密码",
    "auth_confirm_password_label": "确认密码",
    "auth_confirm_password_placeholder": "请再次输入密码 *",
    "auth_google_action": "通过谷歌继续",
    "auth_forgot_password": "忘记密码？",
    "reg_captcha_verifying": "正在验证...",
    "auth_err_password_short": "密码长度不能少于 6 个字符",
    "auth_err_password_mismatch": "两次输入的密码不一致",
    "auth_err_invalid_credentials": "邮箱或密码错误",
    "auth_success_registered": "注册成功！欢迎来到地铁 🚇"
  }
};

let added = 0;
Object.keys(newKeys).forEach(lang => {
  if (translations[lang]) {
    Object.assign(translations[lang], newKeys[lang]);
    added += Object.keys(newKeys[lang]).length;
  }
});

fs.writeFileSync(transPath, JSON.stringify(translations, null, 2), 'utf8');
console.log(`✅ Added/updated ${added} keys across ES, EN, PT, ZH.`);
