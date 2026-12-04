var app = {
    defaultGuid: '00000000-0000-0000-0000-000000000000',
    mapModel: function (objToMap, sourceObj) {

        for (var i in objToMap)
            if (sourceObj.hasOwnProperty(i))
                sourceObj[i] = objToMap[i];

    },
    notNullOrUndefined: function (obj) {
        return obj != null || obj != undefined;
    },
    listnotNullOrUndefined: function (obj) {
        return obj.length > 0;
    },
    stringNotNullorEmpty: function (obj) {
        return obj != '';
    },
    getIdKey: function (obj) {

        var result = {
            Id: null,
            Key: ''
        };

        if (this.notNullOrUndefined(obj) && this.stringNotNullorEmpty(obj)) {
            result.Id = obj.substring(0, obj.indexOf('_'));
            result.Key = obj.substring(obj.indexOf('_') + 1, obj.length);
        }


        return result;
    },
    combineIdKey: function (id, key) {
        return id + '_' + key;
    },
    getURLVariables: function (window) {
        var vars = [], hash;
        var hashes = window.location.href.slice(window.location.href.indexOf('?') + 1).split('&');
        for (var i = 0; i < hashes.length; i++) {
            hash = hashes[i].split('=');
            vars.push(hash[0]);
            vars[hash[0]] = hash[1];
        }
        return vars;
    },
    formatNumber: function (num, decimalPlaces) {
        //Seperates the components of the number
        var n = num.toFixed(decimalPlaces).toString().split(".");
        //Comma-fies the first part
        n[0] = n[0].replace(/\B(?=(\d{3})+(?!\d))/g, ",");
        //Combines the two sections
        return n.join(".");
    },
    generateUUID: function () { // Public Domain/MIT
        var d = new Date().getTime();//Timestamp
        var d2 = (performance && performance.now && (performance.now() * 1000)) || 0;//Time in microseconds since page-load or 0 if unsupported
        return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
            var r = Math.random() * 16;//random number between 0 and 16
            if (d > 0) {//Use timestamp until depleted
                r = (d + r) % 16 | 0;
                d = Math.floor(d / 16);
            } else {//Use microseconds since page-load if supported
                r = (d2 + r) % 16 | 0;
                d2 = Math.floor(d2 / 16);
            }
            return (c === 'x' ? r : (r & 0x3 | 0x8)).toString(16);
        });
    },
    ComputePMT: function (ratePerPeriod, numberOfPayments, presentValue, futureValue, type) {
        if (!futureValue) futureValue = 0;
        if (!type) type = 0;
        if (ratePerPeriod != 0.0) {
            // Interest rate exists

            var q = Math.pow(1 + ratePerPeriod, numberOfPayments);

            return (ratePerPeriod * (futureValue + (q * presentValue))) / ((-1 + q) * (1 + ratePerPeriod * (type)));

        } else if (numberOfPayments != 0.0) {
            // No interest rate, but number of payments exists
            return (futureValue + presentValue) / numberOfPayments;
        }

        return 0;
    },
    findDuplicateArrayWithProperty: function (list, propToCompare) {
        var result = [];

        $.each(list, function (i, v) {
            var duplicate = list.filter(function (x) {
                return x[propToCompare] == v[propToCompare];
            });
            if (duplicate.length > 1) {
                result.push(v);
            }
        })

        return result;
    },
    isValidDate: function (s) {
        var bits = s.split('/');
        var d = new Date(bits[2] + '/' + bits[1] + '/' + bits[0]);
        return !!(d && (d.getMonth() + 1) == bits[1] && d.getDate() == Number(bits[0]));
    },
    turnBlockerOn: function () {

        var formattedMessage = formatString('<div style="margin:10px 0; z-index: 9999;"><div style="float:center; display:block;"></div><div style="float:center;"><h2><span style="margin-left:5px;"></span>{0}</h2></div></div>', 'Please wait...');
        $.blockUI({ message: formattedMessage, overlayCSS: { opacity: 0.7 } });
    },
    turnBlockerOff: function myfunction() {

        $.unblockUI({});
    }



};

function formatString() {
    for (var i = 1; i < arguments.length; i++) {
        var exp = new RegExp('\\{' + (i - 1) + '\\}', 'gm');
        arguments[0] = arguments[0].replace(exp, arguments[i]);
    }
    return arguments[0];
};