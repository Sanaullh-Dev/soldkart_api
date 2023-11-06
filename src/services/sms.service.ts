import axios from "axios";

class SmsServices {
  public sendSmsURI = "https://www.fast2sms.com/dev/bulkV2";

  public async sendOtpSMS(otp: number, numbers: number): Promise<boolean> {
    try {

      var data = { variables_values: otp, route: "otp", numbers };

      const response: any = await axios({
        method: "POST",
        url: this.sendSmsURI,
        headers: {
          accept: "application/json",
          authorization: process.env.SMS_APP_KEY,
        },
        data: data,
      });

      return response.return;

    } catch (error) {
      
    }
  }
}

export default SmsServices;