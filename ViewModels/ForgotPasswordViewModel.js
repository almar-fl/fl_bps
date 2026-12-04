$(function () {
    $.fn.inputFilter = function (inputFilter) {
        return this.on("input keydown keyup mousedown mouseup select contextmenu drop", function () {
            if (inputFilter(this.value)) {
                this.oldValue = this.value;
                this.oldSelectionStart = this.selectionStart;
                this.oldSelectionEnd = this.selectionEnd;
            } else if (this.hasOwnProperty("oldValue")) {
                this.value = this.oldValue;
                this.setSelectionRange(this.oldSelectionStart, this.oldSelectionEnd);
            } else {
                this.value = "";
            }
        });
    };

    var personalNoUtil = '';

    var model = new Vue({
        el: '#forgotPasswordModel',
        data: {
            Username: '',
            MobileNo: '',
            EmailAddress: '',
            ResultMessage: {
                Messages: [],
                IsSuccessful: false
            },
            ResetOption: 'Mobile',
            ResetOptions: [
                { Text: 'Mobile Number', Value: 'Mobile' },
                { Text: 'Email Address', Value: 'Email' }
            ],
            OTP: '',
            HasGeneratedOTP: false,
            IsOTPExpired: false,
            OTPExpiration: 120 //SECONDS
        },
        methods: {
            ResetPassword: function () {

                var isValid = this.ValidateInput();

                if (isValid) {
                    this.ResultMessage.Messages = [];
                    var param = {
                        EmailAddress: this.EmailAddress,
                        Username: this.Username,
                        MobileNo: personalNoUtil.getNumber(),
                        OTP: this.OTP
                    };

                    axios.post('../../api/Transaction/ForgotPassword', param)
                        .then(response => {
                            this.ResultMessage.Messages = response.data.Messages;
                            this.ResultMessage.IsSuccessful = response.data.IsSuccessful;

                            if (response.data.IsSuccessful) {
                                this.EmailAddress = '';
                                this.Username = '';
                                this.MobileNo = '';
                                this.ResetOption = 'Email';
                                this.OTP = '';
                                this.HasGeneratedOTP = false;
                                this.IsOTPExpired = false;
                                this.OTPExpiration = 120;
                            }
                        });

                }

            },
            SampleGet: function () {
                axios.get(url)
                    .then(response => {

                    });
            },
            ValidateInput: function () {
                var isValid = true;

                var messages = [];
                if (this.ResetOption == 'Email') {
                    if (!app.stringNotNullorEmpty(this.EmailAddress)) {
                        isValid = false;
                        messages.push('Email Address is required.');
                    } else if (!ValidateEmail(this.EmailAddress)) {
                        isValid = false;
                        messages.push('Email Address is not in correct format.');
                    }
                } else {

                    //if (!app.stringNotNullorEmpty(this.MobileNo)) {
                    //    isValid = false;
                    //    messages.push('Mobile Number is required.');
                    //}

                    var personalNumberType = personalNoUtil.getNumberType();

                    if (personalNumberType == 1) {
                        if (!personalNoUtil.isValidNumber()) {
                            isValid = false;
                            messages.push('Invalid Mobile Number.');
                        } 
                    } else {
                        isValid = false;
                        messages.push('Invalid Mobile Number.');
                    }
                }


                this.ResultMessage.Messages = messages;

                return isValid;
            },
            ChangeResetOption: function () {
                var val = this.ResetOption;
                this.ResultMessage.Messages = [];
                this.ResultMessage.IsSuccessful = false;

                if (val == 'Email') {
                    this.EmailAddress = '';
                    this.OTPExpiration = 0;
                    this.IsOTPExpired = true;
                    
                } else {
                    this.Username = '';                   
                    this.HasGeneratedOTP = false;
                    this.OTP = '';
                    this.IsOTPExpired = false;
                    this.OTPExpiration = 120;
                }
            },
            ValidateUser: function () {
                if (this.ValidateInput()) {
                    axios.get('../../api/Transaction/ValidateUserForgotPassword?mobileNo=' + personalNoUtil.getNumber())
                        .then(response => {
                            if (app.notNullOrUndefined(response.data)) {
                                if (response.data.IsSuccessful) {
                                    this.HasGeneratedOTP = true;
                                    this.IsOTPExpired = false;
                                    this.OTPCountdown();
                                } else {
                                    this.ResultMessage.Messages = response.data.Messages;
                                }
                            } else {
                                this.ResultMessage.Messages = 'User was not found in our records.';
                            }
                        });
                }

            },
            OTPCountdown: function () {
                if (this.OTPExpiration > 0) {
                    setTimeout(() => {
                        this.OTPExpiration -= 1
                        this.OTPCountdown()
                    }, 1000)
                } else if (this.OTPExpiration == 0) {
                    this.OTPExpiration = 120;
                    this.IsOTPExpired = true;
                }
            },
            GenerateOTP: function () {
                var mobileNo = this.MobileNo;
                axios.get('../api/Transaction/GenerateOTP?mobileNo=' + mobileNo)
                    .then(response => {
                        this.OTP = '';
                        this.IsOTPExpired = true;
                        this.OTPCountdown();
                    });
            }
        },
        mounted: function () {
            var personalMobileNoInput = document.querySelector("#personalMobileNo");

            var mobileOptions = {
                utilsScript: "~/Libraries/intl-mobile-no/utils.min.js",
                preferredCountries: ['ph'],
                placeholderNumberType: 'MOBILE',
                separateDialCode: true,
                autoPlaceholder: "aggressive"
            };

            personalNoUtil = window.intlTelInput(personalMobileNoInput, mobileOptions);
        }
    });

    function ValidateEmail(mail) {
        if (/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/.test(mail)) {
            return true;
        }
        return false;
    }

    $("#personalMobileNo").inputFilter(function (value) {
        var isValidInput = /^\d*$/.test(value);
        if (isValidInput && app.stringNotNullorEmpty(value)) {
            var error = personalNoUtil.getValidationError();
            if (error == intlTelInputUtils.validationError.TOO_LONG) {
                return false;
            }
        }
        return isValidInput;    // Allow digits only, using a RegExp
    });
})