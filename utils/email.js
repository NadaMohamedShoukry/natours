const nodemailer = require('nodemailer');
const pug = require('pug');
// eslint-disable-next-line import/no-extraneous-dependencies
const htmlToText = require('html-to-text');

module.exports = class Email {
  constructor(user, url) {
    this.to = user.email;
    this.url = url;
    this.from = `Nada Shoukry <${process.env.EMAIL_FROM}>`;
    this.firstName = user.name.split(' ')[0];
  }

  // 1 - create transporter
  newTransport() {
    if (process.env.NODE_ENV === 'production') {
      return nodemailer.createTransport({
        service: 'gmail',
        auth: {
          user: process.env.EMAIL_USERNAME,
          pass: process.env.EMAIL_PASSWORD,
        },
      });
    }

    return nodemailer.createTransport({
      // will use service mailtrap not gmail
      host: process.env.EMAIL_HOST,
      port: process.env.EMAIL_PORT,
      // service: 'Gmail',
      auth: {
        user: process.env.EMAIL_USERNAME_DEV,
        pass: process.env.EMAIL_PASSWORD_DEV,
      },
    });
  }

  // 2- Send the email
  async send(template, subject) {
    // 1)) Render HTML based on pug template.

    // This will take the file and render the Pug code into read HTML
    const html = pug.renderFile(`${__dirname}/../views/email/${template}.pug`, {
      // To send email personalization
      firstName: this.firstName,
      url: this.url,
      subject,
    });
    // 2)) Define email options.
    const mailOptions = {
      from: this.from,
      to: this.to,
      subject,
      html,
      text: htmlToText.convert(html),
    };
    // 3)) Create a transport and send email.

    await this.newTransport().sendMail(mailOptions);
    console.log('Email sent successfully!');
  }

  async sendWelcome() {
    await this.send('welcome', 'Welcome to the Natours family.');
  }

  async sendPasswordReset() {
    await this.send(
      'passwordReset',
      'Your password reset token (valid for only 10 minutes).',
    );
  }
};
