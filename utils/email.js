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
    if (process.env.NODE_ENV) {
      //sendgrid
      return 1;
    }

    return nodemailer.createTransport({
      // will use service mailtrap not gmail
      host: process.env.EMAIL_HOST,
      port: process.env.EMAIL_PORT,
      // service: 'Gmail',
      auth: {
        user: process.env.EMAIL_USERNAME,
        pass: process.env.EMAIL_PASSWORD,
      },
    });
  }

  // 2- Send the email
  async send(template, subject) {
    // 1)) Render HTML based on pug template.

    // This will take the file and render the Pug code into read HTML
    const html = pug.renderFile(
      `${__dirname}/../views/emails/${template}.pug`,
      {
        // To send email personalization
        firstName: this.firstName,
        url: this.url,
        subject,
      },
    );
    // 2)) Define email options.
    const mailOptions = {
      from: this.from,
      to: this.to,
      subject,
      html,
      text: htmlToText.fromString(html),
    };
    // 3)) Create a transport and send email.

    await this.newTransport().sendMail(mailOptions);
    console.log('Email sent successfully!');
  }

  async sendWelcome() {
    await this.send('welcome', 'Welcome to the Natours family.');
  }
};
