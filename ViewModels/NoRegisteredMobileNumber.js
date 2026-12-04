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

    var existingNoUtil = '';

    var model = new Vue({
        el: '#registerModel',
        data: {
            //APIURL: 'http://localhost:51470/',
            APIURLMap: mapAPI,
            APIURL: pscAPI,
            Projects: [],
            Username: '',
            Password: '',
            ConfirmPassword: '',
            Project: 'BAC',
            PANo: '',
            PANumber: '',
            ProspectId: '',
            MobileNo: '',
            Firstname: '',
            Lastname: '',
            Birthdate: '',
            EmailAddress: '',
            IsNotValidated: false,
            IsValidated: false,
            ErrorModel: {
                Username: '',
                Password: '',
                ConfirmPassword: '',
                Project: '',
                PANo: '',
                MobileNo: '',
                Firstname: '',
                Lastname: '',
                Birthdate: '',
            },
            ResultMessage: {
                Messages: [],
                IsSuccessful: false
            },
            DitoList: '',
        },
        methods: {
            GetProjects: function () {
                axios.get(this.APIURL + 'api/Reference/GetProjectsForMasterFile')
                    .then(response => {
                        var projects = Enumerable.From(response.data)
                            .OrderBy(function (x) {
                                return x.Code;
                            })
                            .ToArray();

                        var mapItem = $.map(projects, function (item) {
                            return result = {
                                Text: item.Description,
                                Value: item.Code
                            };
                        });

                        this.Projects = mapItem;
                    });
            },
            GetDitoNumberList: function () {
                axios.get('../../api/Transaction/GetDitoList')
                    .then(response => {
                        this.DitoList = response.data.Name;
                    });
            },
            Validate: function () {
                var isValid = true;

                if (!app.stringNotNullorEmpty(this.Project)) {
                    isValid = false;
                    this.ErrorModel.Project = 'Project is required.';
                }
                else {
                    this.ErrorModel.Project = '';
                }

                if (!app.stringNotNullorEmpty(this.PANo)) {
                    isValid = false;
                    this.ErrorModel.PANo = 'Purchase Agreement Number is required.';
                }
                else {
                    this.ErrorModel.PANo = '';
                }

                if (!app.stringNotNullorEmpty(this.Firstname)) {
                    isValid = false;
                    this.ErrorModel.Firstname = 'First name is required.';
                }
                else {
                    this.ErrorModel.Firstname = '';
                }

                if (!app.stringNotNullorEmpty(this.Lastname)) {
                    isValid = false;
                    this.ErrorModel.Lastname = 'Last name is required.';
                }
                else {
                    this.ErrorModel.Lastname = '';
                }

                if (isValid) {
                    var PANumber = this.Project + '-PA' + this.PANo;

                    axios.get(this.APIURL + 'api/Reference/GetPAForExistingCustomerPortal?PA=' + PANumber + '&Site=' + this.Project)
                        .then(response => {
                            var data = response.data;
                            if (!data.IsValid) {
                                axios.get(this.APIURL + 'api/Reference/GetPAForExistingCustomerPortal?PA=' + PANumber1 + '&Site=' + this.Project)
                                    .then(response => {
                                        var datas = response.data;
                                        console.log(PANumber1)
                                        console.log(datas)

                                        if (!datas.IsValid) {
                                            axios.get(this.APIURL + 'api/Reference/GetPAForExistingCustomerPortal?PA=' + PANumber2 + '&Site=' + this.Project)
                                                .then(response => {
                                                    var datass = response.data;

                                                    if (!datass.IsValid) {
                                                        axios.get(this.APIURL + 'api/Reference/GetPAForExistingCustomerPortal?PA=' + PANumber3 + '&Site=' + this.Project)
                                                            .then(response => {
                                                                var datasss = response.data;
                                                                if (datasss.IsValid && datasss.ProspectFirstName.toLowerCase() == this.Firstname.toLowerCase() && datasss.ProspectLastName.toLowerCase() == this.Lastname.toLowerCase()) {
                                                                    this.PANumber = PANumber3;
                                                                    this.ProspectId = datasss.ProspectId;
                                                                    this.Birthdate = datasss.Birthdate;

                                                                    this.IsValidated = true;
                                                                    this.IsNotValidated = false;
                                                                }
                                                            });
                                                    }
                                                    else if (datass.IsValid && datass.ProspectFirstName.toLowerCase() == this.Firstname.toLowerCase() && datass.ProspectLastName.toLowerCase() == this.Lastname.toLowerCase()) {
                                                        this.PANumber = PANumber2;
                                                        this.ProspectId = datass.ProspectId;
                                                        this.Birthdate = datass.Birthdate;

                                                        this.IsValidated = true;
                                                        this.IsNotValidated = false;
                                                    }
                                                    else {
                                                        this.IsValidated = false;
                                                        this.IsNotValidated = true;
                                                    }
                                                });
                                        }
                                        else if (datas.IsValid && datas.ProspectFirstName.toLowerCase() == this.Firstname.toLowerCase() && datas.ProspectLastName.toLowerCase() == this.Lastname.toLowerCase()) {
                                            this.PANumber = PANumber1;
                                            this.ProspectId = datas.ProspectId;
                                            this.Birthdate = datas.Birthdate;

                                            this.IsValidated = true;
                                            this.IsNotValidated = false;
                                        }
                                        else {
                                            this.IsValidated = false;
                                            this.IsNotValidated = true;
                                        }
                                    });
                            }
                            else if (data.IsValid && data.ProspectFirstName.toLowerCase() == this.Firstname.toLowerCase() && data.ProspectLastName.toLowerCase() == this.Lastname.toLowerCase()) {
                                this.PANumber = PANumber;
                                this.ProspectId = data.ProspectId;
                                this.Birthdate = data.Birthdate;

                                this.IsValidated = true;
                                this.IsNotValidated = false;
                            }
                            else {
                                this.IsValidated = false;
                                this.IsNotValidated = true;
                            }
                        });

                }
            },
            Signup: function () {
                var IsValid = true;
                var mobileNumber = $("#existingMobileNo").val();

                if (!app.stringNotNullorEmpty(this.Username)) {
                    IsValid = false;
                    this.ErrorModel.Username = 'Username is required.';
                }
                else {
                    this.ErrorModel.Username = '';
                }


                if (!app.stringNotNullorEmpty(this.ConfirmPassword)) {
                    IsValid = false;
                    this.ErrorModel.ConfirmPassword = 'Confirm Password is required.';
                }
                else {
                    this.ErrorModel.ConfirmPassword = '';
                }

                if (!app.stringNotNullorEmpty(this.Password)) {
                    IsValid = false;
                    this.ErrorModel.Password = 'Password is required.';
                }
                else if (this.Password != '' && this.Password.length < 8) {
                    IsValid = false;
                    this.ErrorModel.Password = 'Password must be atleast 8 characters long and with (1) uppercase letter and (1) number.';
                }
                else if (!CheckPassword(this.Password)) {
                    IsValid = false;
                    this.ErrorModel.Password = 'Password must contain at least (1) uppercase letter and (1) number.';
                }
                else if (this.Password != '' && this.ConfirmPassword != '' && this.Password != this.ConfirmPassword) {
                    IsValid = false;
                    this.ErrorModel.Password = 'Password and Confirm Password did not match.';
                    this.ErrorModel.ConfirmPassword = 'Password and Confirm Password did not match.';
                }
                else {
                    this.ErrorModel.Password = '';
                }

                if (!app.stringNotNullorEmpty(mobileNumber)) {
                    IsValid = false;
                    this.ErrorModel.MobileNo = 'Mobile number is required.';
                }
                else {
                    this.ErrorModel.MobileNo = '';
                }

                var personalNumberType = existingNoUtil.getNumberType();
                var CheckIfDitoNumber = $("#existingMobileNo").val().substring(0, 3);
                var DitoArray = this.DitoList.split(',');

                if (DitoArray.includes(CheckIfDitoNumber) && $("#existingMobileNo").val().length == 10) {
                    model.MobileNo = '';
                }
                else if (personalNumberType == 1) {
                    if (!existingNoUtil.isValidNumber()) {
                        model.ErrorModel.MobileNo = 'Invalid Mobile Number.';
                        IsValid = false;
                    } else {
                        model.ErrorModel.MobileNo = '';
                    }
                }
                else {
                    model.ErrorModel.MobileNo = 'Invalid Mobile Number.';
                    IsValid = false;
                }

                var param = {
                    Project: this.Project,
                    PANo: this.PANumber,
                    EmailAddress: this.EmailAddress,
                    FirstName: this.Firstname,
                    LastName: this.Lastname,
                    Birthdate: $('#existingCustomerBirthdate').val(),
                    Username: this.Username,
                    Password: this.Password,
                    MobileNo: existingNoUtil.getNumber(),
                    ProspectId: this.ProspectId,
                };
                if (IsValid) {
                    axios.post('../../api/Transaction/CreateExistingCustomerWithNoRegisteredNumber', param)
                        .then(response => {
                            this.ResultMessage.Messages = response.data.Messages;
                            this.ResultMessage.IsSuccessful = response.data.IsSuccessful;

                            if (response.data.IsSuccessful) {
                                window.location.href = "/Public/RegistrationSuccess?username=" + this.Username;
                            }
                            else {
                                $('#notify-error').slideDown();
                            }
                        });
                }
            },
            Reset: function () {
                this.PANo = '';
                this.Firstname = '';
                this.Lastname = '';
                this.Username = '';
                this.Password = '';
                this.MobileNo = '';
                this.IsValidated = false;
                this.IsNotValidated = false;
            },
        },
        mounted: function () {
            this.GetProjects();
            this.GetDitoNumberList();

            //$('#existingCustomerBirthdate').datepicker({
            //    changeMonth: true,
            //    changeYear: true,
            //});

            var existingMobileInput = document.querySelector("#existingMobileNo");
            var mobileOptions = {
                utilsScript: "~/Libraries/intl-mobile-no/utils.js",
                preferredCountries: ['ph'],
                placeholderNumberType: 'MOBILE',
                separateDialCode: true,
                autoPlaceholder: "aggressive"
            };

            existingNoUtil = window.intlTelInput(existingMobileInput, mobileOptions);

            $("#existingMobileNo").inputFilter(function (value) {
                var isValidInput = /^\d*$/.test(value);
                if (isValidInput && app.stringNotNullorEmpty(value)) {
                    var error = existingNoUtil.getValidationError();
                    if (error == intlTelInputUtils.validationError.TOO_LONG) {
                        return false;
                    }
                }
                return isValidInput;    // Allow digits only, using a RegExp
            });
        },
        watch: {
        },
        created: function () {

        }
    });

})

$(function () {
    $('[data-toggle="tooltip"]').tooltip({
        animated: 'fade',
        placement: 'right',
        html: true
    });
})

function CheckPassword(val) {
    var pattern = /[A-Z].*\d|\d.*[A-Z]/;

    return pattern.test(val);
}