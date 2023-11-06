"use strict";
exports.randomNumber = function (length) {
    var text = "";
    var possible = "28052023";
    for (var i = 0; i < length; i++) {
        var sup = Math.floor(Math.random() * possible.length);
        text += i > 0 && sup == i ? "0" : possible.charAt(sup);
    }
    return Number(text);
};
//# sourceMappingURL=randomNumber.utils.js.map