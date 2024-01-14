const { check } = require('express-validator');
import ResponseService from '../../services/response.service';
import RxgExpress from '../../utils/rxgExpress.utils';

class ChatValidator {
  public rxgExpress = new RxgExpress();
  public apiResponse = new ResponseService();

  public createChatRoom = [
    check('postId', 'Ads Id is Empty').not().isEmpty(),
    check('buyerId', 'Buyer Id is Empty').not().isEmpty(),
    check('sellerId', 'Seller Id is Empty').not().isEmpty()
  ];
}

export default ChatValidator;
