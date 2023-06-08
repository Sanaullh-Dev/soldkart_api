
exports.numberOnly = function (string) {
    return Boolean(string.match(/^[0-9]+$/) != null ? true : false);
};

exports.vailEmail = function(string) {
    return Boolean(
        string.match(/^([a-zA-Z0-9_\-\.]+)@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.)|(([a-zA-Z0-9\-]+\.)+))([a-zA-Z]{2,4}|[0-9]{1,3})(\]?)$/)
        != null ? true : false
    );
}