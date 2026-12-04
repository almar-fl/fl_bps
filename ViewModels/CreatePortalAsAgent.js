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
            SelectedAgent: [],
            SelectedAgentID: '',
            AgentLevels: [],
            AgentLevel: '',
            AgentLevelCode: 'NONE',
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
                AgentID: '',
                DigitalAgentID: '',
                AgentLevel: '',
            },
            ResultMessage: {
                Messages: [],
                IsSuccessful: false
            },
            DitoList: '',
            AgentID: '',
            DigitalAgentID: '',
            DefaultAgentID: '',
            AgentLevelCode: '',
            IsDigitalAgent: false,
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
            GetAgentLevels: function () {
                axios.get(this.APIURL + 'api/Reference/GetAgentLevelsForMasterFile')
                    .then(response => {
                        var projects = Enumerable.From(response.data)
                            .OrderBy(function (x) {
                                return x.Code;
                            })
                            .ToArray();

                        var mapItem = $.map(projects, function (item) {
                            return result = {
                                AgentLevelId: item.Id,
                                AgentLevelKey: item.Key,
                                ComposedId: item.ComposedId,
                                Text: item.Name,
                                Value: item.Code,
                            };
                        });

                        this.AgentLevels = mapItem;
                    });
            },
            SetAgentLevels: function () {
                if (this.AgentLevel == "dbe6272d-447d-4a9a-8ebc-ece588ae5d74_20150724") {
                    this.AgentLevelCode = "AM";
                }
                else if (this.AgentLevel == "7ec5a50e-2634-4689-84ab-4cb596fed68d_20150724") {
                    this.AgentLevelCode = "SC";
                }
                else if (this.AgentLevel == "a1aabf91-188c-4754-9fcd-78eef275512b_20150724") {
                    this.AgentLevelCode = "UM"; 
                }
                else {
                    this.AgentLevelCode = "NONE";
                }
            },
            GetDitoNumberList: function () {
                axios.get('../../api/Transaction/GetDitoList')
                    .then(response => {
                        this.DitoList = response.data.Name;
                    });
            },
            Validate: function () {
                var isValid = true;
                console.log(this.AgentLevelCode);
                if (!app.stringNotNullorEmpty(this.Project)) {
                    isValid = false;
                    this.ErrorModel.Project = 'Project is required.';
                }
                else {
                    this.ErrorModel.Project = '';
                }

                if (this.IsDigitalAgent) {
                    this.SelectedAgentID = this.Project +"-AGT"+ this.DigitalAgentID;
                    this.DefaultAgentID = this.DigitalAgentID;
                    if (!app.stringNotNullorEmpty(this.DigitalAgentID)) {
                        isValid = false;
                        this.ErrorModel.DigitalAgentID = 'Digital Agent ID is required.';
                    }
                    else {
                        this.ErrorModel.DigitalAgentID = '';
                    }
                }

                if (!this.IsDigitalAgent) {
                    this.SelectedAgentID = this.AgentID + "-" + this.AgentLevelCode;
                    this.DefaultAgentID = this.AgentID;
                    if (!app.stringNotNullorEmpty(this.AgentID)) {
                        isValid = false;
                        this.ErrorModel.AgentID = 'Agent ID is required.';
                    }
                    else {
                        this.ErrorModel.AgentID = '';
                    }
                    if (!app.stringNotNullorEmpty(this.AgentLevel)) {
                        isValid = false;
                        this.ErrorModel.AgentLevel = 'Agent level is required.';
                    }
                    else {
                        this.ErrorModel.AgentLevel = '';
                    }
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

                    axios.get(this.APIURL + '/api/Reference/GetAgentIdCodeSite?code=' + this.SelectedAgentID + '&projectCode=' + this.Project)
                        .then(response => {
                            console.log(response.data);
                            if (response.data != null) {
                                if (this.Firstname.toLowerCase() == response.data.FirstName.toLowerCase() && this.Lastname.toLowerCase() == response.data.Surname.toLowerCase()) {
                                    this.IsValidated = true;
                                    this.IsNotValidated = false;
                                }
                                else {
                                    this.IsValidated = false;
                                    this.IsNotValidated = true;
                                }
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
                    SelectedAgentID: this.SelectedAgentID,
                    DefaultAgentID: this.DefaultAgentID,
                    AgentLevelCode: this.AgentLevelCode,
                };
                if (IsValid) {
                    axios.post('../../api/Transaction/CreatePortalAccountForAgent', param)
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
            this.GetAgentLevels();
            this.GetDitoNumberList();

            var existingMobileInput = document.querySelector("#existingMobileNo");
            var mobileOptions = {
                utilsScript: "~/Libraries/intl-mobile-no/utils.js",
                preferredCountries: ['ph'],
                placeholderNumberType: 'MOBILE',
                separateDialCode: true,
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

            $('#existingMobileNo').attr("placeholder", "");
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