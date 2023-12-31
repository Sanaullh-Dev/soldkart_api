import axios = require('axios');

class SmsServices {
  public sendSmsURI = 'https://www.fast2sms.com/dev/bulkV2';

  public async sendOtpSMS(otp: number, numbers: number): Promise<boolean> {
    try {
      var data = { variables_values: otp, route: 'otp', numbers };

      const response: any = await axios({
        method: 'POST',
        url: this.sendSmsURI,
        headers: {
          accept: 'application/json',
          authorization: process.env.SMS_APP_KEY
        },
        data: data
      });

      return response.return ? true : false;
    } catch (error) {
      console.error('Error sending OTP SMS:', error);
      return false;
    }
  }
}

export default SmsServices;
