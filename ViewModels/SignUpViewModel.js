
function Captcha() {
    var alpha = new Array('A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M', 'N', 'O', 'P', 'Q', 'R', 'S', 'T', 'U', 'V', 'W', 'X', 'Y', 'Z', 'a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j', 'k', 'l', 'm', 'n', 'o', 'p', 'q', 'r', 's', 't', 'u', 'v', 'w', 'x', 'y', 'z');
    var i;
    for (i = 0; i < 6; i++) {
        var a = alpha[Math.floor(Math.random() * alpha.length)];
        var b = alpha[Math.floor(Math.random() * alpha.length)];
        var c = alpha[Math.floor(Math.random() * alpha.length)];
        var d = alpha[Math.floor(Math.random() * alpha.length)];
        var e = alpha[Math.floor(Math.random() * alpha.length)];
        var f = alpha[Math.floor(Math.random() * alpha.length)];
        var g = alpha[Math.floor(Math.random() * alpha.length)];
    }
    var code = a + b + c + d + e + f + g;
    document.getElementById("mainCaptcha").value = code;
    $('.formcontent').hide();
    $('.captache-error').hide();
}
function ValidCaptcha() {
    var string1 = removeSpaces(document.getElementById('mainCaptcha').value);
    var string2 = removeSpaces(document.getElementById('input-captcha').value);
    if (string1 == string2) {
        $('.captache-error').hide();
        $('.formcontent').slideDown();
        document.getElementById("refresh").disabled = true
        document.getElementById("input-captcha").disabled = true;
    }
    else {
        $('.captache-error').slideDown();
        $('.formcontent').hide();
        return false;
    }
}
function removeSpaces(string) {
    return string.split('').join('');
}


$(function () {
    var model = new Vue({
        el: '#signupModel',
        data: {
            //APIURL: 'http://localhost:51470/',
            APIURL: pscAPI,
            ExistingUser: {
                Email: '',
                PANo: '',
                Projects: [],
                Project: 'HO'
            },
            PersonalInfo: {
                FirstName: '',
                MiddleName: '',
                LastName: '',
                ProvinceIdKey: undefined,
                TownCityIdKey: undefined,
                DistrictIdKey: undefined,
                BarangayIdKey: undefined,
                Street: '',
                NationalityIdKey: undefined,
                BirthDate: '',
                Occupation: '',
                CivilStatusIdKey: undefined,
                Gender: undefined,
                EmailAddress: '',
                MobileNumber: '',
                PostalAddressTypeIdKey: undefined,
                ForeignAddress: ''
            },
            ResultMessage: {
                Messages: [],
                IsSuccessful: false
            },
            HasAgreedToTermsAndAgreement: false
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

                        this.ExistingUser.Projects = mapItem;
                    });
            },
            SignUp: function (customer) {
                this.ResultMessage.Messages = [];
                this.ResultMessage.IsSuccessful = false;

                if (!this.HasAgreedToTermsAndAgreement) {
                    this.ResultMessage.Messages = ['You must agree to the Terms and Conditions to process registration.'];
                    return false;
                } 

                var existingUserModel = this.ExistingUser;

                var param = {
                    FirstName: customer.FirstName,
                    MiddleName: customer.MiddleName,
                    LastName: customer.Surname,
                    MobileNumber: customer.MobileNumber,
                    EmailAddress: customer.EmailAddress,
                    Birthdate: customer.DateOfBirth,
                    Occupation: '',
                    CivilStatusIdKey: app.combineIdKey(customer.CivilStatusId, customer.CivilStatusKey),
                    NationalityIdKey: app.combineIdKey(customer.NationalityId, customer.NationalityKey),
                    Gender: customer.Gender,
                    BarangayIdKey: app.combineIdKey(customer.BarangayId, customer.BarangayKey),
                    ProvinceIdKey: app.combineIdKey(customer.ProvinceId, customer.ProvinceKey),
                    TownCityIdKey: app.combineIdKey(customer.TownOrCityId, customer.TownOrCityKey),
                    PostalAddressTypeIdKey: app.combineIdKey(customer.PostalAddressTypeId, customer.PostalAddressTypeKey),
                    Street: customer.Street,
                    EmployerName: '',
                    EmployerBarangayIdKey: '',
                    EmployerProvinceIdKey: '',
                    EmployerTownCityIdKey: '',
                    EmployerDistrictIdKey: '',
                    EmployerStreet: '',
                    ContactFirstName: '',
                    ContactMiddleName: '',
                    ContactLastName: '',
                    ContactRelation: '',
                    ContactDateOfBirth: '',
                    ContactContactNumber: '',
                    User: {
                        ProjectCodes: existingUserModel.Project
                    }
                }


                if (app.notNullOrUndefined(customer.DistrictId)) {
                    param.DistrictIdKey = app.combineIdKey(customer.DistrictId, customer.DistrictKey);
                }

                axios.post('../../api/Transaction/CreateCustomer', param)
                    .then(response => {
                        this.ResultMessage.Messages = response.data.Messages;
                        this.ResultMessage.IsSuccessful = response.data.IsSuccessful;

                        if (response.data.IsSuccessful) {
                            existingUserModel.Email = '';
                            existingUserModel.PANo = '';
                            existingUserModel.Project = 'HO';
                        } 
                    });

            },
            ValidateCustomerPMS: function () {
                var string1 = removeSpaces(document.getElementById('mainCaptcha').value);
                var string2 = removeSpaces(document.getElementById('input-captcha').value);
                ValidCaptcha();

                if (string1 == string2) {

                    this.ResultMessage = {
                        Messages: [],
                        IsSuccessful: false
                    }
                    var email = this.ExistingUser.Email;
                    var project = this.ExistingUser.Project;
                    var paNo = this.ExistingUser.PANo;

                    axios.get(this.APIURL + 'api/Reference/GetProspectByEmail?email=' + email + '&paNo=' + paNo + '&projectCode=' + project)
                        .then(response => {
                            if (app.notNullOrUndefined(response.data)) {
                                if (app.notNullOrUndefined(response.data)) {
                                    this.SignUp(response.data);
                                }
                            } else {
                                this.ResultMessage.Messages = ['User was not found in the database.'];
                            }
                        });
                }
                else {
                    this.ResultMessage.Messages = ['User was not found in the database.'];
                    return false;
                }
            }
        },
        mounted: function () {
            this.GetProjects();
            Captcha();
        },
        watch: {
            HasAgreedToTermsAndAgreement: function (val) {
                if (val) {
                    $('#terms').modal();
                }
            }
        }
    });
})

