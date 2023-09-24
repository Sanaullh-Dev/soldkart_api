class RxgExpress {
    
  public numberOnly = function (value: string) {
    return Boolean(value.match(/^[0-9]+$/) != null ? true : false);
  };

  public vailEmail = function (value: string) {
    return Boolean(
      value.match(
        /^([a-zA-Z0-9_\-\.]+)@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.)|(([a-zA-Z0-9\-]+\.)+))([a-zA-Z]{2,4}|[0-9]{1,3})(\]?)$/
      ) != null
        ? true
        : false
    );
  };
}

export default RxgExpress;
