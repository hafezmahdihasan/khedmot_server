// src/config/emailTemplates.js

const adminWelcomeEmail = ({ name, email, password, role, magicLink }) => {
  const subject = `Welcome to Daily Khidmat Center Online - Your ${role} Account`;
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; margin: 0; padding: 0; background-color: #f5f5f5; }
        .container { max-width: 600px; margin: 20px auto; background: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
        .header { background: linear-gradient(135deg, #00520A, #008830); color: white; padding: 30px; text-align: center; }
        .header h1 { margin: 0; font-size: 24px; }
        .content { padding: 30px; }
        .credentials { background: #f8f9fa; border-left: 4px solid #00520A; padding: 20px; margin: 20px 0; border-radius: 4px; }
        .credentials p { margin: 8px 0; color: #333; }
        .credentials strong { color: #00520A; }
        .button { display: inline-block; padding: 12px 30px; background: #00520A; color: white; text-decoration: none; border-radius: 5px; margin-top: 20px; font-weight: bold; }
        .footer { background: #f8f9fa; padding: 20px; text-align: center; color: #666; font-size: 12px; }
        .footer a { color: #00520A; text-decoration: none; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🕌 Daily Khidmat Center Online</h1>
          <p>Welcome to the Team!</p>
        </div>
        <div class="content">
          <h2>Assalamu Alaikum, ${name}!</h2>
          <p>Your ${role} account has been created successfully. Here are your login credentials:</p>
          <div class="credentials">
            <p><strong>Name:</strong> ${name}</p>
            <p><strong>Email:</strong> ${email}</p>
            <p><strong>Password:</strong> <code style="background: #e9ecef; padding: 4px 8px; border-radius: 3px;">${password}</code></p>
            <p><strong>Role:</strong> ${role}</p>
          </div>
          <p>For security, please change your password after your first login. You can also use the magic login button below for instant access:</p>
          <center>
            <a href="${magicLink}" class="button">🔑 Magic Login (48hr Valid)</a>
          </center>
          <p style="margin-top: 20px; color: #666;">Access the Admin Dashboard: <a href="${process.env.DASHBOARD_URL}" style="color: #00520A;">${process.env.DASHBOARD_URL}</a></p>
        </div>
        <div class="footer">
          <p>© ${new Date().getFullYear()} Daily Khidmat Center Online. All rights reserved.</p>
          <p>This is an automated message, please do not reply.</p>
        </div>
      </div>
    </body>
    </html>
  `;
  return { subject, html };
};

const adminPasswordResetEmail = ({ name, resetLink }) => {
  const subject = "Reset Your Admin Password - Daily Khidmat Center Online";
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; margin: 0; padding: 0; background-color: #f5f5f5; }
        .container { max-width: 600px; margin: 20px auto; background: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
        .header { background: linear-gradient(135deg, #00520A, #008830); color: white; padding: 30px; text-align: center; }
        .header h1 { margin: 0; font-size: 24px; }
        .content { padding: 30px; }
        .button { display: inline-block; padding: 12px 30px; background: #00520A; color: white; text-decoration: none; border-radius: 5px; margin-top: 20px; font-weight: bold; }
        .warning { background: #fff3cd; border-left: 4px solid #ffc107; padding: 15px; margin: 20px 0; border-radius: 4px; color: #856404; }
        .footer { background: #f8f9fa; padding: 20px; text-align: center; color: #666; font-size: 12px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🕌 Daily Khidmat Center Online</h1>
          <p>Password Reset Request</p>
        </div>
        <div class="content">
          <h2>Assalamu Alaikum, ${name}!</h2>
          <p>You requested to reset your admin password. Click the button below to set a new password:</p>
          <center>
            <a href="${resetLink}" class="button">🔒 Reset Password</a>
          </center>
          <div class="warning">
            <strong>⚠️ Important:</strong> This link will expire in ${process.env.RESET_TOKEN_EXPIRES_MIN} minutes. If you didn't request this, please ignore this email.
          </div>
        </div>
        <div class="footer">
          <p>© ${new Date().getFullYear()} Daily Khidmat Center Online. All rights reserved.</p>
          <p>This is an automated message, please do not reply.</p>
        </div>
      </div>
    </body>
    </html>
  `;
  return { subject, html };
};

const teacherPasswordResetEmail = ({ name, resetLink }) => {
  const subject = "Reset Your Password - Daily Khidmat Center Online";
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; margin: 0; padding: 0; background-color: #f5f5f5; }
        .container { max-width: 600px; margin: 20px auto; background: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
        .header { background: linear-gradient(135deg, #00520A, #008830); color: white; padding: 30px; text-align: center; }
        .header h1 { margin: 0; font-size: 24px; }
        .content { padding: 30px; }
        .button { display: inline-block; padding: 12px 30px; background: #00520A; color: white; text-decoration: none; border-radius: 5px; margin-top: 20px; font-weight: bold; }
        .warning { background: #fff3cd; border-left: 4px solid #ffc107; padding: 15px; margin: 20px 0; border-radius: 4px; color: #856404; }
        .footer { background: #f8f9fa; padding: 20px; text-align: center; color: #666; font-size: 12px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🕌 Daily Khidmat Center Online</h1>
          <p>Password Reset Request</p>
        </div>
        <div class="content">
          <h2>Assalamu Alaikum, ${name}!</h2>
          <p>You requested to reset your password. Click the button below to set a new password:</p>
          <center>
            <a href="${resetLink}" class="button">🔒 Reset Password</a>
          </center>
          <div class="warning">
            <strong>⚠️ Important:</strong> This link will expire in ${process.env.RESET_TOKEN_EXPIRES_MIN} minutes. If you didn't request this, please ignore this email.
          </div>
        </div>
        <div class="footer">
          <p>© ${new Date().getFullYear()} Daily Khidmat Center Online. All rights reserved.</p>
          <p>This is an automated message, please do not reply.</p>
        </div>
      </div>
    </body>
    </html>
  `;
  return { subject, html };
};

const hirerPasswordResetEmail = ({ name, resetLink }) => {
  const subject = "Reset Your Password - Daily Khidmat Center Online";
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; margin: 0; padding: 0; background-color: #f5f5f5; }
        .container { max-width: 600px; margin: 20px auto; background: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
        .header { background: linear-gradient(135deg, #00520A, #008830); color: white; padding: 30px; text-align: center; }
        .header h1 { margin: 0; font-size: 24px; }
        .content { padding: 30px; }
        .button { display: inline-block; padding: 12px 30px; background: #00520A; color: white; text-decoration: none; border-radius: 5px; margin-top: 20px; font-weight: bold; }
        .warning { background: #fff3cd; border-left: 4px solid #ffc107; padding: 15px; margin: 20px 0; border-radius: 4px; color: #856404; }
        .footer { background: #f8f9fa; padding: 20px; text-align: center; color: #666; font-size: 12px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🕌 Daily Khidmat Center Online</h1>
          <p>Password Reset Request</p>
        </div>
        <div class="content">
          <h2>Assalamu Alaikum, ${name}!</h2>
          <p>You requested to reset your password. Click the button below to set a new password:</p>
          <center>
            <a href="${resetLink}" class="button">🔒 Reset Password</a>
          </center>
          <div class="warning">
            <strong>⚠️ Important:</strong> This link will expire in ${process.env.RESET_TOKEN_EXPIRES_MIN} minutes. If you didn't request this, please ignore this email.
          </div>
        </div>
        <div class="footer">
          <p>© ${new Date().getFullYear()} Daily Khidmat Center Online. All rights reserved.</p>
          <p>This is an automated message, please do not reply.</p>
        </div>
      </div>
    </body>
    </html>
  `;
  return { subject, html };
};

const teacherAccountAcceptedEmail = ({ name, subscriptionEnd }) => {
  const endDate = subscriptionEnd
    ? new Date(subscriptionEnd).toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : "N/A";
  const subject =
    "Your Account Has Been Approved - Daily Khidmat Center Online";
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; margin: 0; padding: 0; background-color: #f5f5f5; }
        .container { max-width: 600px; margin: 20px auto; background: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
        .header { background: linear-gradient(135deg, #00520A, #008830); color: white; padding: 30px; text-align: center; }
        .header h1 { margin: 0; font-size: 24px; }
        .content { padding: 30px; }
        .info-box { background: #e8f5e9; border-left: 4px solid #00520A; padding: 20px; margin: 20px 0; border-radius: 4px; }
        .footer { background: #f8f9fa; padding: 20px; text-align: center; color: #666; font-size: 12px; }
        .button { display: inline-block; padding: 12px 30px; background: #00520A; color: white; text-decoration: none; border-radius: 5px; margin-top: 20px; font-weight: bold; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🕌 Daily Khidmat Center Online</h1>
          <p>Account Approved!</p>
        </div>
        <div class="content">
          <h2>Mubarak, ${name}! 🎉</h2>
          <p>Your teacher account has been approved by the admin. You can now access all premium features of Daily Khidmat Center Online.</p>
          <div class="info-box">
            <h3 style="margin-top: 0; color: #00520A;">📅 Subscription Details</h3>
            <p style="font-size: 18px;"><strong>Valid Until:</strong> ${endDate}</p>
          </div>
          <p>You can now browse job listings, save your favorites, and connect with madrashas across Bangladesh.</p>
          <center>
            <a href="${process.env.CLIENT_URL}" class="button">🌐 Start Browsing Jobs</a>
          </center>
          <p style="margin-top: 20px; color: #666;">JazakAllahu Khairan for being part of our community!</p>
        </div>
        <div class="footer">
          <p>© ${new Date().getFullYear()} Daily Khidmat Center Online. All rights reserved.</p>
          <p>This is an automated message, please do not reply.</p>
        </div>
      </div>
    </body>
    </html>
  `;
  return { subject, html };
};

const contactMessageNotification = ({ name, email, message, phone }) => {
  const subject = `New Contact Message from ${name} - Daily Khidmat Center Online`;
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; margin: 0; padding: 0; background-color: #f5f5f5; }
        .container { max-width: 600px; margin: 20px auto; background: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
        .header { background: linear-gradient(135deg, #00520A, #008830); color: white; padding: 30px; text-align: center; }
        .header h1 { margin: 0; font-size: 24px; }
        .content { padding: 30px; }
        .message-box { background: #f8f9fa; border-left: 4px solid #00520A; padding: 20px; margin: 20px 0; border-radius: 4px; }
        .field { margin: 10px 0; }
        .field strong { color: #00520A; }
        .footer { background: #f8f9fa; padding: 20px; text-align: center; color: #666; font-size: 12px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🕌 Daily Khidmat Center Online</h1>
          <p>New Contact Message</p>
        </div>
        <div class="content">
          <h2>Message Details</h2>
          <div class="field"><strong>From:</strong> ${name}</div>
          <div class="field"><strong>Email:</strong> ${email}</div>
          ${phone ? `<div class="field"><strong>Phone:</strong> ${phone}</div>` : ""}
          <div class="message-box">
            <h3 style="margin-top: 0; color: #00520A;">📝 Message:</h3>
            <p>${message}</p>
          </div>
          <p>Please respond to this inquiry at your earliest convenience.</p>
        </div>
        <div class="footer">
          <p>© ${new Date().getFullYear()} Daily Khidmat Center Online. All rights reserved.</p>
          <p>This is an automated notification.</p>
        </div>
      </div>
    </body>
    </html>
  `;
  return { subject, html };
};

const magicLoginEmail = ({ name, magicLink }) => {
  const subject = "Your Magic Login Link - Daily Khidmat Center Online";
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; margin: 0; padding: 0; background-color: #f5f5f5; }
        .container { max-width: 600px; margin: 20px auto; background: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
        .header { background: linear-gradient(135deg, #00520A, #008830); color: white; padding: 30px; text-align: center; }
        .header h1 { margin: 0; font-size: 24px; }
        .content { padding: 30px; }
        .button { display: inline-block; padding: 12px 30px; background: #00520A; color: white; text-decoration: none; border-radius: 5px; margin-top: 20px; font-weight: bold; }
        .warning { background: #fff3cd; border-left: 4px solid #ffc107; padding: 15px; margin: 20px 0; border-radius: 4px; color: #856404; }
        .footer { background: #f8f9fa; padding: 20px; text-align: center; color: #666; font-size: 12px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🕌 Daily Khidmat Center Online</h1>
          <p>Magic Login Link</p>
        </div>
        <div class="content">
          <h2>Assalamu Alaikum, ${name}!</h2>
          <p>Click the button below to log in instantly:</p>
          <center>
            <a href="${magicLink}" class="button">🔑 Login Now</a>
          </center>
          <div class="warning">
            <strong>⚠️ Important:</strong> This link will expire in ${process.env.MAGIC_TOKEN_EXPIRES_MIN} minutes. Do not share this link with anyone.
          </div>
        </div>
        <div class="footer">
          <p>© ${new Date().getFullYear()} Daily Khidmat Center Online. All rights reserved.</p>
          <p>This is an automated message, please do not reply.</p>
        </div>
      </div>
    </body>
    </html>
  `;
  return { subject, html };
};

export {
  adminWelcomeEmail,
  adminPasswordResetEmail,
  teacherPasswordResetEmail,
  hirerPasswordResetEmail,
  teacherAccountAcceptedEmail,
  contactMessageNotification,
  magicLoginEmail,
};
