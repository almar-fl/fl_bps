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
    var existingNoUtil = '';
    var otherInfoNoUtil = '';
    var IsFirstStepValid = false;
    var IsSecondStepValid = false;
    var IsFinalStepValid = false;

    var model = new Vue({
        el: '#registerModel',
        data: {
            //APIURL: 'http://localhost:51470/',
            APIURL: pscAPI,
            ExistingCustomerInfo: {
                PANo: '',
                Project: '',
                IsCustomerExisting: false,
                EmailAddress: '',
                FirstName: '',
                LastName: '',
                //MobileNo: ''
            },
            PersonalInfo: {
                FirstName: '',
                MiddleName: '',
                LastName: '',
                Province: undefined,
                TownCity: undefined,
                District: undefined,
                Barangay: undefined,
                Street: '',
                Nationality: undefined,
                BirthDate: '',
                PlaceOfBirth: '',
                Occupation: '',
                CivilStatus: undefined,
                Gender: undefined,
                EmailAddress: '',
                //MobileNo: '',
                PostalAddressType: undefined,
                Country: 'PHL',
                Genders: [],
                Nationalities: [],
                CivilStatuses: [],
                PostalAddressTypes: [],
                TownCities: [],
                Districts: [],
                Barangays: [],
                IsCountryPH: true,
                Username: '',
                Password: '',
                ConfirmPassword: '',
                ForeignAddress: ''
            },
            BillingInfo: {
                Name: '',
                Province: undefined,
                TownCity: undefined,
                District: undefined,
                Barangay: undefined,
                Street: '',
                TownCities: [],
                Districts: [],
                Barangays: [],
                Country: 'PHL',
                IsCountryPH: true,
                IsSameAddress: false,
                ForeignAddress: ''
            },
            OtherInfo: {
                FirstName: '',
                MiddleName: '',
                LastName: '',
                Relation: '',
                BirthDate: '',
                ContactNo: '',
            },
            Countries: [],
            Provinces: [],
            TownCities: [],
            Districts: [],
            Barangays: [],
            ResultMessage: {
                Messages: [],
                IsSuccessful: false,
            },
            ErrorModel: {
                FirstName: '',
                MiddleName: '',
                LastName: '',
                Country: '',
                Province: '',
                TownCity: '',
                Barangay: '',
                Street: '',
                Nationality: '',
                BirthDate: '',
                PlaceOfBirth: '',
                Occupation: '',
                CivilStatus: '',
                Gender: '',
                EmailAddress: '',
                MobileNo: '',
                PostalAddressType: '',
                Username: '',
                ForeignAddress: '',
                Password: '',
                ConfirmPassword: '',
                OtherInfoMobileNo: '',
                BillingInfoProvince: '',
                BillingInfoTownCity: '',
                BillingInfoBarangay: '',
                BillingInfoStreet: '',
                BillingInfoForeignAddress: '',
            },
            ExistingErrorModel: {
                Project: '',
                PANo: '',
                FirstName: '',
                LastName: '',
                Birthdate: '',
                MobileNo: ''
            },
            ExistingUser: {
                Messages: [],
                IsSuccessful: false,
            },
            ShowSuggestions: false,
            HasAgreedToTermsAndAgreement: false,
            IsNewCustomerValid: false,
            IsExistingCustomerValid: false,
            OTPExpiration: 120, //seconds
            HasGeneratedOTP: false,
            CanSaveForm: false,
            OTP: '',
            Projects: [],
            Email: [],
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
            GetMasterData: function () {
                var model = this;
                var urlAPI = model.APIURL;

                axios.all([
                    axios.get(urlAPI + '/api/Reference/GetProvincesByProject'),
                    axios.get(urlAPI + '/api/Reference/GetTownOrCitiesByProject'),
                    //axios.get(urlAPI + '/api/Reference/GetDistrictsByProject?projectCode=' + "BAC"),
                    //axios.get(urlAPI + '/api/Reference/GetBarangaysByProject?projectCode=' + "BAC"),
                    axios.get(urlAPI + '/api/Reference/GetNationalities'),
                    axios.get(urlAPI + '/api/Reference/GetCivilStatuses'),
                    axios.get(urlAPI + '/api/Reference/GetGenders'),
                    axios.get(urlAPI + '/api/Reference/GetPostalAddressTypes'),
                    axios.get('../api/Administration/GetCountryList')
                ])
                    .then(axios.spread(function (provinces, towns, nationalities, civilStatuses, genders, postalAddress, countries) {
                        var provinceList = Enumerable.From(provinces.data)
                            .OrderBy(function (x) {
                                return x.Code;
                            })
                            .ToArray()

                        model.Provinces = SetDropdown(true, provinceList);

                        model.TownCities = towns.data;
                        //model.Districts = districts.data;
                        //model.Barangays = barangays.data;
                        model.PersonalInfo.Nationalities = SetDropdown(true, nationalities.data);
                        model.PersonalInfo.CivilStatuses = SetDropdown(true, civilStatuses.data);
                        model.PersonalInfo.PostalAddressTypes = SetDropdown(true, postalAddress.data);
                        model.PersonalInfo.Genders = SetDropdown(false, genders.data);
                        model.Countries = countries.data;
                    }));
            },
            SetTownCity: function (isPersonalInfo) {
                if (isPersonalInfo) {
                    var personalInfo = this.PersonalInfo;
                    if (app.notNullOrUndefined(personalInfo.Province)) {
                        var list = Enumerable.From(this.TownCities)
                            .Where(function (x) {
                                return ((x.Province.Id + '_' + x.Province.Key) == personalInfo.Province);
                            })
                            .OrderBy(function (x) { return x.Code })

                        personalInfo.TownCity = undefined;
                        personalInfo.District = undefined;
                        personalInfo.Barangay = undefined;
                        personalInfo.TownCities = [];
                        personalInfo.Districts = [];
                        personalInfo.Barangays = [];

                        personalInfo.TownCities = SetDropdown(true, list.ToArray());
                    } else {
                        personalInfo.TownCity = undefined;
                        personalInfo.District = undefined;
                        personalInfo.Barangay = undefined;
                        personalInfo.TownCities = [];
                        personalInfo.Districts = [];
                        personalInfo.Barangays = [];
                    }
                } else {
                    var billingInfo = this.BillingInfo;
                    if (app.notNullOrUndefined(billingInfo.Province)) {
                        var list = Enumerable.From(this.TownCities)
                            .Where(function (x) {
                                return ((x.Province.Id + '_' + x.Province.Key) == billingInfo.Province);
                            })
                            .OrderBy(function (x) { return x.Code })

                        billingInfo.TownCity = undefined;
                        billingInfo.District = undefined;
                        billingInfo.Barangay = undefined;
                        billingInfo.TownCities = [];
                        billingInfo.Districts = [];
                        billingInfo.Barangays = [];

                        billingInfo.TownCities = SetDropdown(true, list.ToArray());
                    } else {
                        billingInfo.TownCity = undefined;
                        billingInfo.District = undefined;
                        billingInfo.Barangay = undefined;
                        billingInfo.TownCities = [];
                        billingInfo.Districts = [];
                        billingInfo.Barangays = [];
                    }
                }
            },
            SetDistrictBarangay: function (isPersonalInfo) {
                if (isPersonalInfo) {
                    var personalInfo = this.PersonalInfo;
                    if (app.notNullOrUndefined(personalInfo.TownCity)) {


                        axios.get(this.APIURL + '/api/Reference/GetDistrictBarangay?townCity=' + personalInfo.TownCity)
                            .then(response => {
                                var listDistrict = Enumerable.From(response.data.Districts)
                                    //.Where(function (x) {
                                    //    return ((x.TownOrCity.Id + '_' + x.TownOrCity.Key) == personalInfo.TownCity);
                                    //})
                                    .OrderBy(function (x) { return x.Code })

                                var listBarangays = Enumerable.From(response.data.Barangays)
                                    //.Where(function (x) {
                                    //    return ((x.TownOrCity.Id + '_' + x.TownOrCity.Key) == personalInfo.TownCity);
                                    //})
                                    .OrderBy(function (x) { return x.Code })

                                personalInfo.District = undefined;
                                personalInfo.Barangay = undefined;
                                personalInfo.Districts = [];
                                personalInfo.Barangays = [];

                                personalInfo.Districts = SetDropdown(true, listDistrict.ToArray());
                                personalInfo.Barangays = SetDropdown(true, listBarangays.ToArray());
                            });


                    } else {
                        personalInfo.District = undefined;
                        personalInfo.Barangay = undefined;
                        personalInfo.Districts = [];
                        personalInfo.Barangays = [];
                    }
                } else {
                    var billingInfo = this.BillingInfo;
                    if (app.notNullOrUndefined(billingInfo.TownCity)) {
                        axios.get(this.APIURL + '/api/Reference/GetDistrictBarangay?townCity=' + billingInfo.TownCity)
                            .then(response => {
                                var listDistrict = Enumerable.From(response.data.Districts)
                                    //.Where(function (x) {
                                    //    return ((x.TownOrCity.Id + '_' + x.TownOrCity.Key) == personalInfo.TownCity);
                                    //})
                                    .OrderBy(function (x) { return x.Code })

                                var listBarangays = Enumerable.From(response.data.Barangays)
                                    //.Where(function (x) {
                                    //    return ((x.TownOrCity.Id + '_' + x.TownOrCity.Key) == personalInfo.TownCity);
                                    //})
                                    .OrderBy(function (x) { return x.Code })

                                billingInfo.District = undefined;
                                billingInfo.Barangay = undefined;
                                billingInfo.Districts = [];
                                billingInfo.Barangays = [];

                                billingInfo.Districts = SetDropdown(true, listDistrict.ToArray());
                                billingInfo.Barangays = SetDropdown(true, listBarangays.ToArray());
                            });
                    } else {
                        billingInfo.District = undefined;
                        billingInfo.Barangay = undefined;
                        billingInfo.Districts = [];
                        billingInfo.Barangays = [];
                    }
                }
            },
            CopyDistrictBarangay: function (district, barangay) {
                var billingInfo = this.BillingInfo;
                if (app.notNullOrUndefined(billingInfo.TownCity)) {
                    axios.get(this.APIURL + '/api/Reference/GetDistrictBarangay?townCity=' + billingInfo.TownCity)
                        .then(response => {
                            var listDistrict = Enumerable.From(response.data.Districts)
                                //.Where(function (x) {
                                //    return ((x.TownOrCity.Id + '_' + x.TownOrCity.Key) == personalInfo.TownCity);
                                //})
                                .OrderBy(function (x) { return x.Code })

                            var listBarangays = Enumerable.From(response.data.Barangays)
                                //.Where(function (x) {
                                //    return ((x.TownOrCity.Id + '_' + x.TownOrCity.Key) == personalInfo.TownCity);
                                //})
                                .OrderBy(function (x) { return x.Code })

                            billingInfo.District = district;
                            billingInfo.Barangay = barangay;
                            billingInfo.Districts = [];
                            billingInfo.Barangays = [];

                            billingInfo.Districts = SetDropdown(true, listDistrict.ToArray());
                            billingInfo.Barangays = SetDropdown(true, listBarangays.ToArray());
                        });
                } else {
                    billingInfo.District = undefined;
                    billingInfo.Barangay = undefined;
                    billingInfo.Districts = [];
                    billingInfo.Barangays = [];
                }
            },
            ConfirmDetails: function () {
                $('#confirmationModal').modal({
                    backdrop: 'static',
                    keyboard: false
                })
                $('#confirmationModal').modal('show');
            },
            RegisterCustomer: function () {

                var personalInfo = this.PersonalInfo;
                var billingInfo = this.BillingInfo;
                var otherInfo = this.OtherInfo;

                var param = {
                    FirstName: personalInfo.FirstName,
                    MiddleName: personalInfo.MiddleName,
                    LastName: personalInfo.LastName,
                    MobileNumber: personalNoUtil.getNumber(),
                    EmailAddress: personalInfo.EmailAddress,
                    Birthdate: $('#personalBirthdate').val(),
                    PlaceOfBirth: personalInfo.PlaceOfBirth,
                    Occupation: personalInfo.Occupation,
                    CivilStatusIdKey: personalInfo.CivilStatus,
                    NationalityIdKey: personalInfo.Nationality,
                    Gender: personalInfo.Gender,
                    BarangayIdKey: personalInfo.Barangay,
                    ProvinceIdKey: personalInfo.Province,
                    TownCityIdKey: personalInfo.TownCity,
                    PostalAddressTypeIdKey: personalInfo.PostalAddressType,
                    DistrictIdKey: personalInfo.District,
                    Street: personalInfo.IsCountryPH ? personalInfo.Street : personalInfo.ForeignAddress,
                    Country: personalInfo.Country,
                    BillingInformationCountry: billingInfo.Country,
                    BillingInformationBarangayIdKey: billingInfo.Barangay,
                    BillingInformationProvinceIdKey: billingInfo.Province,
                    BillingInformationTownCityIdKey: billingInfo.TownCity,
                    BillingInformationDistrictIdKey: billingInfo.District,
                    BillingInformationStreet: billingInfo.IsCountryPH ? billingInfo.Street : billingInfo.ForeignAddress,
                    ContactFirstName: otherInfo.FirstName,
                    ContactMiddleName: otherInfo.MiddleName,
                    ContactLastName: otherInfo.LastName,
                    ContactRelation: otherInfo.Relation,
                    ContactDateOfBirth: $('#otherInfoBirthDate').val(),
                    ContactContactNumber: app.stringNotNullorEmpty($('#otherInfoMobileNo').val()) ? otherInfoNoUtil.getNumber() : '',
                    Username: personalInfo.Username,
                    Password: personalInfo.Password,
                    OTP: this.OTP
                }

                axios.post('../../api/Transaction/CreateCustomer', param)
                    .then(response => {
                        this.ResultMessage.Messages = response.data.Messages;
                        this.ResultMessage.IsSuccessful = response.data.IsSuccessful;

                        if (response.data.IsSuccessful) {
                            window.location.href = "/Public/RegistrationSuccess?username=" + this.PersonalInfo.Username;
                            //this.ClearValues();
                            //this.Previous();
                        }
                    });
            },
            SaveCustomer: function () {
                var isExistingCustomerValid = this.IsExistingCustomerValid;
                var isnewCustomerValid = this.IsNewCustomerValid;
                this.CanSaveForm = true;

                this.ResultMessage.Messages = [];
                this.ResultMessage.IsSuccessful = false;
                if (this.ExistingCustomerInfo.IsCustomerExisting) {
                    if (isExistingCustomerValid && this.CanSaveForm) {
                        var existingCustomer = this.ExistingCustomerInfo;
                        var birthDate = $('#existingCustomerBirthdate').val();


                        var param = {
                            Project: existingCustomer.Project,
                            PANo: existingCustomer.PANo,
                            EmailAddress: existingCustomer.EmailAddress,
                            Username: this.PersonalInfo.Username,
                            FirstName: existingCustomer.FirstName,
                            LastName: existingCustomer.LastName,
                            Birthdate: birthDate,
                            Password: this.PersonalInfo.Password,
                            MobileNo: existingNoUtil.getNumber(),
                            OTP: this.OTP
                        };

                        axios.post('../../api/Transaction/CreateExistingCustomer', param)
                            .then(response => {
                                this.ResultMessage.Messages = response.data.Messages;
                                this.ResultMessage.IsSuccessful = response.data.IsSuccessful;
                                if (response.data.IsSuccessful) {
                                    window.location.href = "/Public/RegistrationSuccess?username=" + this.PersonalInfo.Username;
                                    //this.ClearValues();
                                    //this.Previous();
                                }
                            });
                    }
                } else {
                    if (isnewCustomerValid && this.CanSaveForm) {
                        var personalInfo = this.PersonalInfo;
                        var billingInfo = this.BillingInfo;
                        var otherInfo = this.OtherInfo;

                        var param = {
                            FirstName: personalInfo.FirstName,
                            MiddleName: personalInfo.MiddleName,
                            LastName: personalInfo.LastName,
                            MobileNumber: personalNoUtil.getNumber(),
                            EmailAddress: personalInfo.EmailAddress,
                            Birthdate: $('#personalBirthdate').val(),
                            PlaceOfBirth: personalInfo.PlaceOfBirth,
                            Occupation: personalInfo.Occupation,
                            CivilStatusIdKey: personalInfo.CivilStatus,
                            NationalityIdKey: personalInfo.Nationality,
                            Gender: personalInfo.Gender,
                            BarangayIdKey: personalInfo.Barangay,
                            ProvinceIdKey: personalInfo.Province,
                            TownCityIdKey: personalInfo.TownCity,
                            PostalAddressTypeIdKey: personalInfo.PostalAddressType,
                            DistrictIdKey: personalInfo.District,
                            Street: personalInfo.IsCountryPH ? personalInfo.Street : personalInfo.ForeignAddress,
                            Country: personalInfo.Country,
                            BillingInformationCountry: billingInfo.Country,
                            BillingInformationBarangayIdKey: billingInfo.Barangay,
                            BillingInformationProvinceIdKey: billingInfo.Province,
                            BillingInformationTownCityIdKey: billingInfo.TownCity,
                            BillingInformationDistrictIdKey: billingInfo.District,
                            BillingInformationStreet: billingInfo.IsCountryPH ? billingInfo.Street : billingInfo.ForeignAddress,
                            ContactFirstName: otherInfo.FirstName,
                            ContactMiddleName: otherInfo.MiddleName,
                            ContactLastName: otherInfo.LastName,
                            ContactRelation: otherInfo.Relation,
                            ContactDateOfBirth: $('#otherInfoBirthDate').val(),
                            ContactContactNumber: app.stringNotNullorEmpty($('#otherInfoMobileNo').val()) ? otherInfoNoUtil.getNumber() : '',
                            Username: personalInfo.Username,
                            Password: personalInfo.Password,
                            OTP: this.OTP
                        }

                        axios.post('../../api/Transaction/CreateCustomer', param)
                            .then(response => {
                                this.ResultMessage.Messages = response.data.Messages;
                                this.ResultMessage.IsSuccessful = response.data.IsSuccessful;

                                if (response.data.IsSuccessful) {
                                    window.location.href = "/Public/RegistrationSuccess?username=" + this.PersonalInfo.Username;
                                    //this.ClearValues();
                                    //this.Previous();
                                }
                            });
                    }
                }
            },
            ClearValues: function () {

                this.ExistingCustomerInfo = {
                    PANo: '',
                    Project: '',
                    IsCustomerExisting: false,
                    EmailAddress: '',
                    FirstName: '',
                    LastName: '',
                    MobileNo: ''
                };

                this.PersonalInfo = {
                    FirstName: '',
                    MiddleName: '',
                    LastName: '',
                    Province: undefined,
                    TownCity: undefined,
                    District: undefined,
                    Barangay: undefined,
                    Street: '',
                    Nationality: undefined,
                    BirthDate: '',
                    Occupation: '',
                    CivilStatus: undefined,
                    Gender: undefined,
                    EmailAddress: '',
                    //MobileNo: '',
                    PostalAddressType: undefined,
                    Genders: [],
                    Nationalities: [],
                    CivilStatuses: [],
                    PostalAddressTypes: [],
                    TownCities: [],
                    Districts: [],
                    Barangays: [],
                    Country: 'PHL',
                    IsCountryPH: true,
                    Username: '',
                    ForeignAddress: '',
                    Password: '',
                    ConfirmPassword: ''
                };

                this.BillingInfo = {
                    Province: undefined,
                    TownCity: undefined,
                    District: undefined,
                    Barangay: undefined,
                    Street: '',
                    TownCities: [],
                    Districts: [],
                    Barangays: [],
                    Country: 'PHL',
                    IsCountryPH: true,
                    IsSameAddress: false,
                    ForeignAddress: ''
                };

                this.OtherInfo = {
                    FirstName: '',
                    MiddleName: '',
                    LastName: '',
                    Relation: '',
                    BirthDate: '',
                    ContactNo: ''
                };

                this.HasAgreedToTermsAndAgreement = false;
                this.OTP = '';
                this.IsNewCustomerValid = false;
                this.IsExistingCustomerValid = false;
                this.OTPExpiration = 120;
                this.HasGeneratedOTP = false;
                this.CanSaveForm = false;

                $('#personalBirthdate').val('');
                $('#existingCustomerBirthdate').val('');
                $('#otherInfoBirthDate').val('');

                this.Projects = [];

            },
            ValidateModel: function () {
                var result = true;
                var model = this.ErrorModel;
                var infoModel = this.PersonalInfo;
                var infoBdate = $('#personalBirthdate').val();
                var notIncludedFields = ['BirthDate', 'MobileNo']

                $.each(infoModel, function (i, v) {
                    if (app.notNullOrUndefined(model[i]) && jQuery.inArray(i, notIncludedFields) == -1) {
                        var prop = i;
                        if (app.notNullOrUndefined(v) && app.stringNotNullorEmpty(v)) {
                            model[i] = '';
                            if (i.EmailAddress != '') {
                                if (prop == 'EmailAddress') {
                                    if (ValidateEmail(v)) {
                                        model[i] = '';
                                    } else {
                                        model[i] = 'Email Address is invalid.';
                                    }
                                }
                            }

                            if (prop == 'Country' && v != 'PHL') {
                                model.Province = '';
                                model.TownCity = '';
                                model.Barangay = '';
                                model.Street = '';
                            } else {
                                model.ForeignAddress = '';
                            }
                        } else {
                            if (prop == 'TownCity') {
                                prop = "Town/City";
                            } else if (prop == 'PostalAddressType') {
                                prop = "Mailing Option";
                            } else if (prop == 'ForeignAddress') {
                                prop = "Address";
                            }


                            if (!infoModel.IsCountryPH) {

                                if (prop == "Province") {
                                    model.Province = '';
                                }

                                if (prop == "Town/City") {
                                    model.TownCity = '';
                                }

                                if (prop == "Barangay") {
                                    model.Barangay = '';
                                }

                                if (prop == "Street") {
                                    model.Street = '';
                                }

                            } else {
                                if (prop == "Address") {
                                    model.ForeignAddress = '';
                                }
                            }
                        }
                    }
                });

                if (app.notNullOrUndefined(infoBdate) && app.stringNotNullorEmpty(infoBdate)) {
                    //if (isValidDate(infoBdate) && isDateValidFormat(infoBdate)) {
                    if (isDateValidFormat(infoBdate)) {
                        model.BirthDate = '';
                    } else {
                        model.BirthDate = "Date of Birth is invalid format must be in MM/DD/YYYY.";
                    }
                } else {
                    model.BirthDate = "Date of Birth is required.";
                }

                var personalNumberType = personalNoUtil.getNumberType();
                var CheckIfDitoNumber = $("#personalMobileNo").val().substring(0, 3);
                var DitoArray = this.DitoList.split(',');

                if (DitoArray.includes(CheckIfDitoNumber) && $("#personalMobileNo").val().length == 10) {
                    model.MobileNo = '';
                }                
                else if (personalNumberType == 1)
                {
                    if (!personalNoUtil.isValidNumber()) {
                        model.MobileNo = 'Invalid Mobile Number.';
                    }
                    else
                    {
                        model.MobileNo = '';
                    }
                }
                else
                {
                    model.MobileNo = 'Invalid Mobile Number.';
                }

                var otherInfoNumberType = otherInfoNoUtil.getNumberType();
                var CheckIfDitoOtherInfoNumber = $("#otherInfoMobileNo").val().substring(0, 3);
                var otherInfoDitoArray = this.DitoList.split(',');

                if (otherInfoDitoArray.includes(CheckIfDitoOtherInfoNumber) && $("#otherInfoMobileNo").val().length == 10) {
                    model.OtherInfoMobileNo = '';
                }                
                else if (personalNumberType == 1)
                {
                    if (!otherInfoNumberType.isValidNumber()) {
                        model.OtherInfoMobileNo = 'Invalid Mobile Number.';
                    }
                    else
                    {
                        model.OtherInfoMobileNo = '';
                    }
                }
                else
                {
                    model.OtherInfoMobileNo = 'Invalid Mobile Number.';
                }


                $.each(model, function (i, v) {
                    if (app.stringNotNullorEmpty(v)) {
                        result = false;
                    }
                })

                return result;
            },
            ChangeCountry: function (isPersonalInfo) {
                if (isPersonalInfo) {
                    var personalInfo = this.PersonalInfo;
                    personalInfo.IsCountryPH = personalInfo.Country == "PHL";

                    personalInfo.Province = undefined;
                    personalInfo.TownCity = undefined;
                    personalInfo.District = undefined;
                    personalInfo.Barangay = undefined;
                    personalInfo.TownCities = [];
                    personalInfo.Districts = [];
                    personalInfo.Barangays = [];
                } else {
                    var billingInfo = this.BillingInfo;
                    billingInfo.IsCountryPH = billingInfo.Country == "PHL";

                    billingInfo.Province = undefined;
                    billingInfo.TownCity = undefined;
                    billingInfo.District = undefined;
                    billingInfo.Barangay = undefined;
                    billingInfo.TownCities = [];
                    billingInfo.Districts = [];
                    billingInfo.Barangays = [];
                }
            },
            AcceptTerms: function () {
                $("#AgreeTerms").prop("checked", true);
                this.HasAgreedToTermsAndAgreement = true;
            },
            DeclineTerms: function () {
                $("#AgreeTerms").prop("checked", false);
                this.HasAgreedToTermsAndAgreement = false;
            },
            SecondStep: function () {
                this.ResultMessage.Messages = [];
                this.ResultMessage.IsSuccessful = false;
                var isValid = true;

                if (!this.ExistingCustomerInfo.IsCustomerExisting) {

                    var errorModel = this.ErrorModel;
                    var personalInfo = this.PersonalInfo;
                    //isValid = this.ValidateModel();

                    //Field Number 1
                    if (app.notNullOrUndefined(this.PersonalInfo.Province)) {
                        this.ErrorModel.Province = '';
                    } else {
                        isValid = false;
                        this.ErrorModel.Province = 'Province is required.';
                    }

                    if (app.notNullOrUndefined(this.PersonalInfo.TownCity)) {
                        this.ErrorModel.TownCity = '';
                    } else {
                        isValid = false;
                        this.ErrorModel.TownCity = 'Town/City is required.';
                    }

                    if (app.notNullOrUndefined(this.PersonalInfo.Barangay)) {
                        this.ErrorModel.Barangay = '';
                    } else {
                        isValid = false;
                        this.ErrorModel.Barangay = 'Barangay is required.';
                    }

                    if (app.notNullOrUndefined(this.PersonalInfo.Street) && app.stringNotNullorEmpty(this.PersonalInfo.Street)) {
                        this.ErrorModel.Street = '';
                    } else {
                        isValid = false;
                        this.ErrorModel.Street = 'Street is required.';
                    }


                    if (app.notNullOrUndefined(this.BillingInfo.Province)) {
                        this.ErrorModel.BillingInfoProvince = '';
                    } else {
                        isValid = false;
                        this.ErrorModel.BillingInfoProvince = 'Province is required.';
                    }

                    if (app.notNullOrUndefined(this.BillingInfo.TownCity)) {
                        this.ErrorModel.BillingInfoTownCity = '';
                    } else {
                        isValid = false;
                        this.ErrorModel.BillingInfoTownCity = 'Town/City is required.';
                    }

                    if (app.notNullOrUndefined(this.BillingInfo.Barangay)) {
                        this.ErrorModel.BillingInfoBarangay = '';
                    } else {
                        isValid = false;
                        this.ErrorModel.BillingInfoBarangay = 'Barangay is required.';
                    }

                    if (app.notNullOrUndefined(this.BillingInfo.Street) && app.stringNotNullorEmpty(this.BillingInfo.Street)) {
                        this.ErrorModel.BillingInfoStreet = '';
                    } else {
                        isValid = false;
                        this.ErrorModel.BillingInfoStreet = 'Street is required.';
                    }

                    if (!this.BillingInfo.IsCountryPH) {
                        if (app.notNullOrUndefined(this.BillingInfo.ForeignAddress) && app.stringNotNullorEmpty(this.BillingInfo.ForeignAddress)) {
                            this.ErrorModel.BillingInfoForeignAddress = '';
                        } else {
                            isValid = false;
                            this.ErrorModel.BillingInfoForeignAddress = 'Foreign address is required.';
                        }
                    }
                    IsFirstStepValid = false;
                    IsSecondStepValid = isValid;
                }
            },

            FirstStep: function () {
                this.ResultMessage.Messages = [];
                this.ResultMessage.IsSuccessful = false;
                var isValid = true;

                if (!this.ExistingCustomerInfo.IsCustomerExisting) {

                    var errorModel = this.ErrorModel;
                    var personalInfo = this.PersonalInfo;
                    //isValid = this.ValidateModel();


                    //Check customer if existing
                    var param = {
                        Username: this.PersonalInfo.Username,
                        MobileNo: personalNoUtil.getNumber(),
                        EmailAddress: this.PersonalInfo.EmailAddress,
                        Project: this.ExistingCustomerInfo.IsCustomerExisting ? this.ExistingCustomerInfo.Project : '',
                        PANo: this.ExistingCustomerInfo.IsCustomerExisting ? this.ExistingCustomerInfo.PANo : '',
                        FirstName: this.ExistingCustomerInfo.IsCustomerExisting ? this.ExistingCustomerInfo.FirstName : '',
                        LastName: this.ExistingCustomerInfo.IsCustomerExisting ? this.ExistingCustomerInfo.LastName : '',
                        Birthdate: this.ExistingCustomerInfo.IsCustomerExisting ? $('#existingCustomerBirthdate').val() : undefined,
                        //MobileNo: this.ExistingCustomerInfo.IsCustomerExisting ? existingNoUtil.getNumber() : '',
                        IsCustomerExisting: this.ExistingCustomerInfo.IsCustomerExisting
                    };
                    axios.post('../../api/Transaction/ValidateCustomer', param)
                        .then(response => {
                            var isShowSuggestion = false;

                            $.each(response.data.Messages, function (i, v) {
                                if (v == "Username already exists in our records.") {
                                    isShowSuggestion = true;
                                    IsFirstStepValid = false;
                                }
                                if (v == "Mobile number exists in our records.") {
                                    isShowSuggestion = true;
                                    IsFirstStepValid = false;
                                }
                                if (v == "Email already exists in our records.") {
                                    isShowSuggestion = true;
                                    IsFirstStepValid = false;
                                }
                            });

                            //this.ShowSuggestions = isShowSuggestion;

                            if (isShowSuggestion) {
                                $('#suggestionModal').modal({
                                    backdrop: 'static',
                                    keyboard: false
                                })
                                $('#suggestionModal').modal('show');
                            }

                            this.ExistingUser.Messages = response.data.Messages;
                            this.ExistingUser.IsSuccessful = response.data.IsSuccessful;
                        });


                    //Field Number 1
                    if (!this.HasAgreedToTermsAndAgreement) {
                        this.ResultMessage.IsSuccessful = false;
                        this.ResultMessage.Messages.push("You must agree to the Terms and Conditions to process registration.");
                        isValid = false;
                    }
                    if (!app.stringNotNullorEmpty(this.PersonalInfo.Username)) {
                        isValid = false;
                        this.ErrorModel.Username = 'Username is required.';
                    } else {
                        this.ErrorModel.Username = '';
                    }

                    if (!app.stringNotNullorEmpty(this.PersonalInfo.Password)) {
                        isValid = false;
                        this.ErrorModel.Password = 'Password is required.';
                    } else {
                        this.ErrorModel.Password = '';
                    }

                    if (!app.stringNotNullorEmpty(this.PersonalInfo.ConfirmPassword)) {
                        isValid = false;
                        this.ErrorModel.ConfirmPassword = 'Confirm Password is required.';
                    } else {
                        this.ErrorModel.ConfirmPassword = '';
                    }

                    if (app.stringNotNullorEmpty(this.PersonalInfo.Password) && this.PersonalInfo.Password.length < 8) {
                        this.ErrorModel.Password = 'Password must be atleast 8 characters long and with (1) uppercase letter and (1) number.';
                        isValid = false;
                    } else if (!CheckPassword(this.PersonalInfo.Password)) {
                        this.ErrorModel.Password = 'Password must contain at least (1) uppercase letter and (1) number.';
                        isValid = false;
                    }

                    if (app.stringNotNullorEmpty(this.PersonalInfo.Password) && this.PersonalInfo.Password != this.PersonalInfo.ConfirmPassword) {
                        this.ErrorModel.Password = 'Password and Confirm Password did not match.';
                        this.ErrorModel.ConfirmPassword = 'Password and Confirm Password did not match.';
                        isValid = false;
                    }

                    if (app.notNullOrUndefined(this.PersonalInfo.FirstName) && app.stringNotNullorEmpty(this.PersonalInfo.FirstName)) {
                        this.ErrorModel.FirstName = '';
                    } else {
                        isValid = false;
                        this.ErrorModel.FirstName = 'First Name is required.';
                    }

                    if (app.notNullOrUndefined(this.PersonalInfo.MiddleName) && app.stringNotNullorEmpty(this.PersonalInfo.MiddleName)) {
                        this.ErrorModel.MiddleName = '';
                    } else {
                        isValid = false;
                        this.ErrorModel.MiddleName = 'Middle Name is required.';
                    }

                    if (app.notNullOrUndefined(this.PersonalInfo.LastName) && app.stringNotNullorEmpty(this.PersonalInfo.LastName)) {
                        this.ErrorModel.LastName = '';
                    } else {
                        isValid = false;
                        this.ErrorModel.LastName = 'Last Name is required.';
                    }

                    var infoBdate = $('#personalBirthdate').val();

                    if (app.notNullOrUndefined(infoBdate) && app.stringNotNullorEmpty(infoBdate)) {
                        //if (isValidDate(infoBdate) && isDateValidFormat(infoBdate)) {
                        if (isDateValidFormat(infoBdate)) {
                            this.ErrorModel.BirthDate = '';
                        } else {
                            isValid = false;
                            this.ErrorModel.BirthDate = "Date of Birth is invalid format must be in MM/DD/YYYY.";
                        }
                    } else {
                        isValid = false;
                        this.ErrorModel.BirthDate = "Date of Birth is required.";
                    }

                    var personalNumberType = personalNoUtil.getNumberType();
                    var CheckIfDitoNumber = $("#personalMobileNo").val().substring(0, 3);
                    var DitoArray = this.DitoList.split(',');

                    if (DitoArray.includes(CheckIfDitoNumber) && $("#personalMobileNo").val().length == 10) {
                        this.ErrorModel.MobileNo = '';
                    }
                    else if (personalNumberType == 1) {
                        if (!personalNoUtil.isValidNumber()) {
                            isValid = false;
                            this.ErrorModel.MobileNo = 'Invalid Mobile Number.';
                        }
                        else {
                            this.ErrorModel.MobileNo = '';
                        }
                    }
                    else {
                        isValid = false;
                        this.ErrorModel.MobileNo = 'Invalid Mobile Number.';
                    }

                    //if (!app.stringNotNullorEmpty(personalInfo.EmailAddress)) {
                    //    errorModel.EmailAddress = 'Email Address is required.';
                    //    isValid = false;
                    //} else {
                    //    errorModel.EmailAddress = '';
                    //}

                    if (app.notNullOrUndefined(this.PersonalInfo.CivilStatus)) {
                        this.ErrorModel.CivilStatus = '';
                    } else {
                        isValid = false;
                        this.ErrorModel.CivilStatus = 'Civil Status is required.';
                    }

                    if (app.notNullOrUndefined(this.PersonalInfo.Gender)) {
                        this.ErrorModel.Gender = '';
                    } else {
                        isValid = false;
                        this.ErrorModel.Gender = 'Gender is required.';
                    }

                    if (app.notNullOrUndefined(this.PersonalInfo.Nationality)) {
                        this.ErrorModel.Nationality = '';
                    } else {
                        isValid = false;
                        this.ErrorModel.Nationality = 'Nationality is required.';
                    }

                    if (app.notNullOrUndefined(this.PersonalInfo.PlaceOfBirth) && app.stringNotNullorEmpty(this.PersonalInfo.PlaceOfBirth)) {
                        this.ErrorModel.PlaceOfBirth = '';
                    } else {
                        isValid = false;
                        this.ErrorModel.PlaceOfBirth = 'Place of Birth is required.';
                    }

                    if (app.notNullOrUndefined(this.PersonalInfo.Occupation) && app.stringNotNullorEmpty(this.PersonalInfo.Occupation)) {
                        this.ErrorModel.Occupation = '';
                    } else {
                        isValid = false;
                        this.ErrorModel.Occupation = 'Occupation is required.';
                    }

                    if (app.notNullOrUndefined(this.PersonalInfo.PostalAddressType)) {
                        this.ErrorModel.PostalAddressType = '';
                    } else {
                        isValid = false;
                        this.ErrorModel.PostalAddressType = 'Mailing option is required.';
                    }
                }
                IsFirstStepValid = isValid;
            },

            Proceed: function () {

                //var x = personalNoUtil.getNumber();
                //var xx = personalNoUtil.getSelectedCountryData().dialCode;
                //var y = intlTelInputUtils.formatNumber(x, xx, 2);
                //var yy = intlTelInputUtils.formatNumber(x, xx, 0);

                //console.log(y, yy);

                //return false;
                this.ResultMessage.Messages = [];
                this.ResultMessage.IsSuccessful = false;
                var isValid = true;

                if (this.ExistingCustomerInfo.IsCustomerExisting) {
                    //var existingCustomer = this.ExistingCustomerInfo;
                    //var errorModel = this.ExistingErrorModel;
                    //var birthDate = $('#existingCustomerBirthdate').val();
                    //var numberType = existingNoUtil.getNumberType();

                    //if (numberType == 1) {
                    //    if (!existingNoUtil.isValidNumber()) {
                    //        isValid = false;
                    //        model.MobileNo = 'Invalid Mobile Number.';
                    //    } else {
                    //        model.MobileNo = '';
                    //    }
                    //} else {
                    //    isValid = false;
                    //    model.MobileNo = 'Invalid Mobile Number.';
                    //}

                    //if (app.stringNotNullorEmpty(this.existingMobileNo)) {
                    //    isValid = false;
                    //    errorModel.MobileNo = 'Mobile No. is required.';
                    //}
                    //else {
                    //    this.ExistingErrorModel.MobileNo = '';
                    //}

                    //if (!app.stringNotNullorEmpty(existingCustomer.PANo)) {
                    //    isValid = false;
                    //    errorModel.PANo = 'Purchase Agreement No. is required.';
                    //} else {
                    //    this.ExistingErrorModel.PANo = '';
                    //}

                    //if (!app.stringNotNullorEmpty(this.PersonalInfo.Username)) {
                    //    isValid = false;
                    //    this.ErrorModel.Username = 'Username is required.';
                    //} else {
                    //    this.ErrorModel.Username = '';
                    //}

                    //if (!this.HasAgreedToTermsAndAgreement) {
                    //    this.ResultMessage.Messages = ['You must agree to the Terms and Conditions to process registration.'];
                    //    isValid = false;
                    //}

                    //if (!app.stringNotNullorEmpty(existingCustomer.MobileNo)) {
                    //    isValid = false;
                    //    errorModel.MobileNo = 'Mobile Number is required.';
                    //} else {
                    //    errorModel.MobileNo = '';
                    //}

                    //if (app.stringNotNullorEmpty(this.PersonalInfo.Password) && this.PersonalInfo.Password.length < 8) {
                    //    this.ErrorModel.Password = 'Password must be atleast 8 characters long and with (1) uppercase letter and (1) number.';
                    //    isValid = false;
                    //} else if (!CheckPassword(this.PersonalInfo.Password)) {
                    //    this.ErrorModel.Password = 'Password must contain at least (1) uppercase letter and (1) number.';
                    //    isValid = false;
                    //}

                    //if (app.stringNotNullorEmpty(this.PersonalInfo.Password) && this.PersonalInfo.Password != this.PersonalInfo.ConfirmPassword) {
                    //    this.ErrorModel.Password = 'Password and Confirm Password did not match.';
                    //    this.ErrorModel.ConfirmPassword = 'Password and Confirm Password did not match.';

                    //    isValid = false;
                    //}

                    //if (app.notNullOrUndefined(birthDate) && app.stringNotNullorEmpty(birthDate)) {
                    //    if (isDateValidFormat(birthDate)) {
                    //        errorModel.Birthdate = '';
                    //    } else {
                    //        isValid = false;
                    //        errorModel.Birthdate = "Date of Birth is invalid format must be in MM/DD/YYYY.";
                    //    }
                    //} else {
                    //    isValid = false;
                    //    errorModel.Birthdate = "Date of Birth is required.";
                    //}

                    //if (!app.stringNotNullorEmpty(existingCustomer.FirstName)) {
                    //    errorModel.FirstName = 'First Name is required.';
                    //    isValid = false;
                    //} else {
                    //    errorModel.FirstName = '';
                    //}

                    //if (!app.stringNotNullorEmpty(existingCustomer.LastName)) {
                    //    errorModel.LastName = 'Last Name is required.';
                    //    isValid = false;
                    //} else {
                    //    errorModel.LastName = '';
                    //}

                    //this.IsExistingCustomerValid = isValid;
                }
                else {
                    var errorModel = this.ErrorModel;
                    var personalInfo = this.PersonalInfo;
                    isValid = this.ValidateModel();                    

                    //Field Number 1
                    if (!app.stringNotNullorEmpty(this.PersonalInfo.Username)) {
                        isValid = false;
                        this.ErrorModel.Username = 'Username is required.';
                    } else {
                        this.ErrorModel.Username = '';
                    }

                    if (!app.stringNotNullorEmpty(this.PersonalInfo.Password)) {
                        isValid = false;
                        this.ErrorModel.Password = 'Password is required.';
                    } else {
                        this.ErrorModel.Password = '';
                    }

                    if (!app.stringNotNullorEmpty(this.PersonalInfo.ConfirmPassword)) {
                        isValid = false;
                        this.ErrorModel.ConfirmPassword = 'Confirm Password is required.';
                    } else {
                        this.ErrorModel.ConfirmPassword = '';
                    }

                    if (app.stringNotNullorEmpty(this.PersonalInfo.Password) && this.PersonalInfo.Password.length < 8) {
                        this.ErrorModel.Password = 'Password must be atleast 8 characters long and with (1) uppercase letter and (1) number.';
                        isValid = false;
                    } else if (!CheckPassword(this.PersonalInfo.Password)) {
                        this.ErrorModel.Password = 'Password must contain at least (1) uppercase letter and (1) number.';
                        isValid = false;
                    }

                    if (app.stringNotNullorEmpty(this.PersonalInfo.Password) && this.PersonalInfo.Password != this.PersonalInfo.ConfirmPassword) {
                        this.ErrorModel.Password = 'Password and Confirm Password did not match.';
                        this.ErrorModel.ConfirmPassword = 'Password and Confirm Password did not match.';

                        isValid = false;
                    }

                    if (app.notNullOrUndefined(this.PersonalInfo.FirstName) && app.stringNotNullorEmpty(this.PersonalInfo.FirstName)) {
                        this.ErrorModel.FirstName = '';
                    } else {
                        this.ErrorModel.FirstName = 'First Name is required.';
                    }
                    if (app.notNullOrUndefined(this.PersonalInfo.MiddleName) && app.stringNotNullorEmpty(this.PersonalInfo.MiddleName)) {
                        this.ErrorModel.MiddleName = '';
                    } else {
                        this.ErrorModel.MiddleName = 'Middle Name is required.';
                    }

                    if (app.notNullOrUndefined(this.PersonalInfo.LastName) && app.stringNotNullorEmpty(this.PersonalInfo.LastName)) {
                        this.ErrorModel.LastName = '';
                    } else {
                        this.ErrorModel.LastName = 'Last Name is required.';
                    }

                    //if (!app.stringNotNullorEmpty(personalInfo.EmailAddress)) {
                    //    errorModel.EmailAddress = 'Email Address is required.';
                    //    isValid = false;
                    //} else {
                    //    errorModel.EmailAddress = '';
                    //}

                    if (app.notNullOrUndefined(this.PersonalInfo.CivilStatus)) {
                        this.ErrorModel.CivilStatus = '';
                    } else {
                        this.ErrorModel.CivilStatus = 'Civil Status is required.';
                    }

                    if (app.notNullOrUndefined(this.PersonalInfo.Gender)) {
                        this.ErrorModel.Gender = '';
                    } else {
                        this.ErrorModel.Gender = 'Gender is required.';
                    }

                    if (app.notNullOrUndefined(this.PersonalInfo.Nationality)) {
                        this.ErrorModel.Nationality = '';
                    } else {
                        this.ErrorModel.Nationality = 'Nationality is required.';
                    }

                    if (app.notNullOrUndefined(this.PersonalInfo.PlaceOfBirth) && app.stringNotNullorEmpty(this.PersonalInfo.PlaceOfBirth)) {
                        this.ErrorModel.PlaceOfBirth = '';
                    } else {
                        this.ErrorModel.PlaceOfBirth = 'Place of Birth is required.';
                    }

                    if (app.notNullOrUndefined(this.PersonalInfo.Occupation) && app.stringNotNullorEmpty(this.PersonalInfo.Occupation)) {
                        this.ErrorModel.Occupation = '';
                    } else {
                        this.ErrorModel.Occupation = 'Occupation is required.';
                    }

                    if (app.notNullOrUndefined(this.PersonalInfo.PostalAddressType)) {
                        this.ErrorModel.PostalAddressType = '';
                    } else {
                        this.ErrorModel.PostalAddressType = 'Mailing option is required.';
                    }

                    //Field Number 2
                    if (app.notNullOrUndefined(this.PersonalInfo.Province)) {
                        this.ErrorModel.Province = '';
                    } else {
                        this.ErrorModel.Province = 'Province is required.';
                    }

                    if (app.notNullOrUndefined(this.PersonalInfo.TownCity)) {
                        this.ErrorModel.TownCity = '';
                    } else {
                        this.ErrorModel.TownCity = 'Town/City is required.';
                    }

                    if (app.notNullOrUndefined(this.PersonalInfo.Barangay)) {
                        this.ErrorModel.Barangay = '';
                    } else {
                        this.ErrorModel.Barangay = 'Barangay is required.';
                    }

                    if (app.notNullOrUndefined(this.PersonalInfo.Street) && app.stringNotNullorEmpty(this.PersonalInfo.Street)) {
                        this.ErrorModel.Street = '';
                    } else {
                        this.ErrorModel.Street = 'Street is required.';
                    }

                    if (!this.HasAgreedToTermsAndAgreement) {
                        this.ResultMessage.Messages = ['You must agree to the Terms and Conditions to process registration.'];
                        isValid = false;
                    }

                    this.IsNewCustomerValid = isValid;
                }

                if (isValid) {

                    current_fs = $(this).parent();
                    next_fs = $(this).parent().next();

                    //Add Class Active
                    $("#progressbar li").eq($("fieldset").index(next_fs)).addClass("active");

                    //show the next fieldset
                    next_fs.show();
                    //hide the current fieldset with style
                    current_fs.animate({
                        opacity: 0
                    }, {
                        step: function (now) {
                            // for making fielset appear animation
                            opacity = 1 - now;

                            current_fs.css({
                                'display': 'none',
                                'position': 'relative'
                            });
                            next_fs.css({
                                'opacity': opacity
                            });
                        },
                        duration: 500
                    });
                    setProgressBar(++current);

                    var param = {
                        Project: this.ExistingCustomerInfo.IsCustomerExisting ? this.ExistingCustomerInfo.Project : '',
                        PANo: this.ExistingCustomerInfo.IsCustomerExisting ? this.ExistingCustomerInfo.PANo : '',
                        Username: this.PersonalInfo.Username,
                        FirstName: this.ExistingCustomerInfo.IsCustomerExisting ? this.ExistingCustomerInfo.FirstName : '',
                        LastName: this.ExistingCustomerInfo.IsCustomerExisting ? this.ExistingCustomerInfo.LastName : '',
                        Birthdate: this.ExistingCustomerInfo.IsCustomerExisting ? $('#existingCustomerBirthdate').val() : undefined,
                        //MobileNo: this.ExistingCustomerInfo.IsCustomerExisting ? existingNoUtil.getNumber() : '',
                        MobileNo: this.ExistingCustomerInfo.IsCustomerExisting ? existingNoUtil.getNumber() : personalNoUtil.getNumber(),
                        EmailAddress: this.ExistingCustomerInfo.IsCustomerExisting ? this.ExistingCustomerInfo.EmailAddress : this.PersonalInfo.EmailAddress,
                        IsCustomerExisting: this.ExistingCustomerInfo.IsCustomerExisting
                    };

                    axios.post('../../api/Transaction/ValidateCustomer', param)
                        .then(response => {

                            var isShowSuggestion = false;

                            $.each(response.data.Messages, function (i, v) {
                                if (v == "Username already exists in our records.") {
                                    isShowSuggestion = true;
                                }
                                if (v == "Mobile number exists in our records.") {
                                    isShowSuggestion = true;
                                }
                                if (v == "Email already exists in our records.") {
                                    isShowSuggestion = true;
                                }
                            });

                            //this.ShowSuggestions = isShowSuggestion;

                            if (isShowSuggestion) {
                                $('#myModal').modal({
                                    backdrop: 'static',
                                    keyboard: false
                                })
                                $('#suggestionModal').modal('show');
                            }
                            
                            this.ResultMessage.Messages = response.data.Messages;
                            this.ResultMessage.IsSuccessful = response.data.IsSuccessful;
                            console.log(this.ResultMessage.Messages)
                            if (response.data.IsSuccessful) {
                                $("#registration-form-tab").removeClass('active');
                                $("#step-2").addClass('active');
                                $("#reg-tab-1").removeClass('active');
                                $("#reg-tab-2").addClass('active');
                                $("#registration-form").hide();
                                $("#step-2").fadeIn();
                            }
                        });

                }
            },
            Previous: function () {
                $("#step-2").removeClass('active');
                $("#registration-form-tab").addClass('active');
                $("#reg-tab-2").removeClass('active');
                $("#reg-tab-1").addClass('active');
                $("#step-2").hide();
                $("#registration-form").fadeIn();
            },
            GenerateOTP: function () {
                var personalMobileNo = personalNoUtil.getNumber();
                var existingMobileNo = existingNoUtil.getNumber();
                var newEmailAddress = this.PersonalInfo.EmailAddress;
                var birthDate = $('#existingCustomerBirthdate').val();
                var mobileNo = (this.ExistingCustomerInfo.IsCustomerExisting ? existingMobileNo : personalMobileNo);
                var paNo = this.ExistingCustomerInfo.PANo;
                var paNO = paNo.padStart(7,0);

                axios.get('../api/Transaction/GenerateEmailOTP?mobileNo=' + mobileNo + '&emailAddress=' + newEmailAddress + '&paNo=' + paNO + '&projectCode=' + this.ExistingCustomerInfo.Project + '&firstName=' + this.ExistingCustomerInfo.FirstName + '&lastName=' + this.ExistingCustomerInfo.LastName + '&birthDate=' + birthDate)
                    .then(response => {
                        this.OTP = '';
                        this.HasGeneratedOTP = true;
                        this.OTPCountdown();
                    });
            },
            OTPCountdown: function () {
                if (this.OTPExpiration > 0) {
                    setTimeout(() => {
                        this.OTPExpiration -= 1
                        this.OTPCountdown()
                    }, 1000)
                } else if (this.OTPExpiration == 0) {
                    this.OTPExpiration = 120;
                    this.HasGeneratedOTP = false;
                }
            },
        },
        mounted: function () {
            this.GetDitoNumberList();
            $('#existingMemorialLot').modal('show');

            //$("#existingMemorialLotYes").click(function () {
            //    $("#existingCustomer").click();
            //});

            //$("#AgreeTerms").click(function () {
            //    $('#terms').modal('show');
            //    $("#AgreeTerms").prop("checked", true);
            //});

            $('[data-toggle="tooltip"]').tooltip({
                animated: 'fade',
                placement: 'top',
                html: true
            });
            var personalMobileNoInput = document.querySelector("#personalMobileNo");
            var existingMobileInput = document.querySelector("#existingMobileNo");
            var otherInfoMobileInput = document.querySelector("#otherInfoMobileNo");

            var mobileOptions = {
                utilsScript: "~/Libraries/intl-mobile-no/utils.js",
                preferredCountries: ['ph'],
                placeholderNumberType: 'MOBILE',
                separateDialCode: true,
                autoPlaceholder: "aggressive"
            };

            personalNoUtil = window.intlTelInput(personalMobileNoInput, mobileOptions);
            //existingNoUtil = window.intlTelInput(existingMobileInput, mobileOptions);
            otherInfoNoUtil = window.intlTelInput(otherInfoMobileInput, mobileOptions);

            var maxYear = moment().subtract(18, 'year').year();
            var minYear = maxYear - 80;

            $('#personalBirthdate, #otherInfoBirthDate, #existingCustomerBirthdate').datepicker({
                changeMonth: true,
                changeYear: true,
                yearRange: minYear.toString() + ":" + maxYear.toString(),
                defaultDate: "01/01/" + maxYear.toString()
            });

            $('.date').mask('00/00/0000');
            //$('.mobileNumber').mask('00000000000');
            //$('#personalMobileNo').mask('00-00')



            this.GetMasterData();
        },
        watch: {
            HasAgreedToTermsAndAgreement: function (val) {
                if (val) {
                    $('#terms').modal();
                }
            },
            'BillingInfo.IsSameAddress': function (val) {
                var billingInfo = this.BillingInfo;
                var personalInfo = this.PersonalInfo;

                if (val) {
                    billingInfo.Country = personalInfo.Country;
                    billingInfo.IsCountryPH = personalInfo.IsCountryPH;
                    if (billingInfo.IsCountryPH) {
                        billingInfo.Province = personalInfo.Province;
                        this.SetTownCity(false);
                        billingInfo.TownCity = personalInfo.TownCity;
                        this.CopyDistrictBarangay(personalInfo.District, personalInfo.Barangay);
                        billingInfo.Street = personalInfo.Street
                    } else {
                        billingInfo.Street = personalInfo.Street
                    }
                }
            },
            'ExistingCustomerInfo.IsCustomerExisting': function (val) {
                if (val) {
                    this.GetProjects();
                    this.ExistingCustomerInfo.Project = 'BAC';

                    this.ErrorModel = {
                        FirstName: '',
                        MiddleName: '',
                        LastName: '',
                        Country: '',
                        Province: '',
                        TownCity: '',
                        Barangay: '',
                        Street: '',
                        Nationality: '',
                        BirthDate: '',
                        Occupation: '',
                        CivilStatus: '',
                        Gender: '',
                        MobileNo: '',
                        PostalAddressType: '',
                        Username: '',
                        ForeignAddress: '',
                        Password: '',
                        ConfirmPassword: '',
                        OtherInfoMobileNo: ''
                    }

                } else {
                    this.Projects = [];
                    this.ExistingCustomerInfo.Project = '';
                    this.ExistingCustomerInfo.PANo = '';
                    this.ExistingCustomerInfo.FirstName = '';
                    this.ExistingCustomerInfo.LastName = '';
                    this.ExistingCustomerInfo.EmailAddress = '';
                    //this.ExistingCustomerInfo.MobileNo = '';
                    $('#existingCustomerBirthdate').val('');
                    //$('#existingMobileNo').val('');

                    this.ExistingErrorModel = {
                        FirstName: '',
                        LastName: '',
                        Birthdate: '',
                        PANo: '',
                        Project: '',
                        MobileNo: ''
                    };

                }
            },
            //OTP: function (val) {
            //    if (app.stringNotNullorEmpty(val) && app.notNullOrUndefined(val) && val.length == 6) {
            //        this.CanSaveForm = true;
            //    } else {
            //        this.CanSaveForm = false;
            //    }
            //}

            //'PersonalInfo.FirstName': function (val) {
            //    if (app.notNullOrUndefined(val) && app.stringNotNullorEmpty(val)) {
            //        this.ErrorModel.FirstName = '';
            //    } else {
            //        this.ErrorModel.FirstName = 'First Name is required.';
            //    }
            //},
            //'PersonalInfo.MiddleName': function (val) {

            //    if (app.notNullOrUndefined(val) && app.stringNotNullorEmpty(val)) {
            //        this.ErrorModel.MiddleName = '';
            //    } else {
            //        this.ErrorModel.MiddleName = 'Middle Name is required.';
            //    }
            //},
            //'PersonalInfo.LastName': function (val) {

            //    if (app.notNullOrUndefined(val) && app.stringNotNullorEmpty(val)) {
            //        this.ErrorModel.LastName = '';
            //    } else {
            //        this.ErrorModel.LastName = 'Last Name is required.';
            //    }
            //},
            //'PersonalInfo.Province': function (val) {
            //    if (app.notNullOrUndefined(val)) {
            //        this.ErrorModel.Province = '';
            //    } else {
            //        this.ErrorModel.Province = 'Province is required.';
            //    }
            //},
            //'PersonalInfo.TownCity': function (val) {

            //    if (app.notNullOrUndefined(val)) {
            //        this.ErrorModel.TownCity = '';
            //    } else {
            //        this.ErrorModel.TownCity = 'Town/City is required.';
            //    }
            //},
            //'PersonalInfo.Barangay': function (val) {

            //    if (app.notNullOrUndefined(val)) {
            //        this.ErrorModel.Barangay = '';
            //    } else {
            //        this.ErrorModel.Barangay = 'Barangay is required.';
            //    }
            //},
            //'PersonalInfo.Street': function (val) {

            //    if (app.notNullOrUndefined(val) && app.stringNotNullorEmpty(val)) {
            //        this.ErrorModel.Street = '';
            //    } else {
            //        this.ErrorModel.Street = 'Street is required.';
            //    }
            //},
            //'PersonalInfo.Nationality': function (val) {

            //    if (app.notNullOrUndefined(val)) {
            //        this.ErrorModel.Nationality = '';
            //    } else {
            //        this.ErrorModel.Nationality = 'Nationality is required.';
            //    }
            //},
            //'PersonalInfo.Occupation': function (val) {

            //    if (app.notNullOrUndefined(val) && app.stringNotNullorEmpty(val)) {
            //        this.ErrorModel.Occupation = '';
            //    } else {
            //        this.ErrorModel.Occupation = 'Occupation is required.';
            //    }
            //},
            //'PersonalInfo.CivilStatus': function (val) {

            //    if (app.notNullOrUndefined(val)) {
            //        this.ErrorModel.CivilStatus = '';
            //    } else {
            //        this.ErrorModel.CivilStatus = 'Civil Status is required.';
            //    }
            //},
            //'PersonalInfo.Gender': function (val) {

            //    if (app.notNullOrUndefined(val)) {
            //        this.ErrorModel.Gender = '';
            //    } else {
            //        this.ErrorModel.Gender = 'Gender is required.';
            //    }
            //},
            //'PersonalInfo.EmailAddress': function (val) {

            //    if (app.notNullOrUndefined(val) && app.stringNotNullorEmpty(val)) {
            //        if (ValidateEmail(val)) {
            //            this.ErrorModel.EmailAddress = '';
            //        } else {
            //            this.ErrorModel.EmailAddress = 'Email Address is invalid.';
            //        }

            //    } else {
            //        this.ErrorModel.EmailAddress = 'Email Address is required.';
            //    }
            //},
            //'PersonalInfo.MobileNo': function (val) {

            //    if (app.notNullOrUndefined(val) && app.stringNotNullorEmpty(val)) {
            //        this.ErrorModel.MobileNo = '';
            //    } else {
            //        this.ErrorModel.MobileNo = 'Mobile Number is required.';
            //    }
            //},
            //'PersonalInfo.PostalAddressType': function (val) {

            //    if (app.notNullOrUndefined(val)) {
            //        this.ErrorModel.PostalAddressType = '';
            //    } else {
            //        this.ErrorModel.PostalAddressType = 'Mailing option is required.';
            //    }
            //},
        }
    });

    function SetDropdown(isIdKey, list) {

        var listItems = [];

        var mapItem = $.map(list, function (item) {
            if (isIdKey) {
                return result = {
                    Text: item.Description,
                    Value: (item.Id + '_' + item.Key)
                };
            }

            return result = {
                Text: item.Description,
                Value: item.Code
            };
        });

        if (mapItem.length > 0) {
            mapItem.unshift({ Text: 'Choose', Value: undefined });
            listItems = mapItem;
        } else {
            listItems = [];
        }

        return listItems;

    }

    function AddSpace(str) {
        var result = str.replace(/([A-Z])/g, ' $1').trim();
        return result;
    }

    function ValidateEmail(mail) {
        if (/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/.test(mail)) {
            return true;
        }
        return false;
    }

    function isValidDate(s) {
        var bits = s.split('/');
        var d = new Date(bits[2] + '/' + bits[1] + '/' + bits[0]);
        return !!(d && (d.getMonth() + 1) == bits[1] && d.getDate() == Number(bits[0]));
    }

    function isDateValidFormat(str) {
        var dateMMDDYYYRegex = "^[0-9]{2}/[0-9]{2}/[0-9]{4}$";
        return str.match(dateMMDDYYYRegex);
    }

    function CheckPassword(val) {
        var pattern = /[A-Z].*\d|\d.*[A-Z]/;

        return pattern.test(val);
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

    //$("#existingMobileNo").inputFilter(function (value) {
    //    var isValidInput = /^\d*$/.test(value);
    //    if (isValidInput && app.stringNotNullorEmpty(value)) {
    //        var error = existingNoUtil.getValidationError();
    //        if (error == intlTelInputUtils.validationError.TOO_LONG) {
    //            return false;
    //        }
    //    }
    //    return isValidInput;
    //});

    $("#otherInfoMobileNo").inputFilter(function (value) {
        var isValidInput = /^\d*$/.test(value);
        if (isValidInput && app.stringNotNullorEmpty(value)) {
            var error = otherInfoNoUtil.getValidationError();
            if (error == intlTelInputUtils.validationError.TOO_LONG) {
                return false;
            }
        }
        return isValidInput;    // Allow digits only, using a RegExp
    });
    $(document).ready(function () {

        var current_fs, next_fs, previous_fs; //fieldsets
        var opacity;
        var current = 1;
        var steps = $("fieldset").length;

        setProgressBar(current);

        $(".next").click(function () {
            //if (true) {
            if (IsFirstStepValid || IsSecondStepValid) {
                console.log(IsFirstStepValid);
                console.log(IsSecondStepValid);
                current_fs = $(this).parent();
                next_fs = $(this).parent().next();

                //Add Class Active
                $("#progressbar li").eq($("fieldset").index(next_fs)).addClass("active");

                //show the next fieldset
                next_fs.show();
                //hide the current fieldset with style
                current_fs.animate({
                    opacity: 0
                }, {
                    step: function (now) {
                        // for making fielset appear animation
                        opacity = 1 - now;

                        current_fs.css({
                            'display': 'none',
                            'position': 'relative'
                        });
                        next_fs.css({
                            'opacity': opacity
                        });
                    },
                    duration: 500
                });
                setProgressBar(++current);
            }
        });

        $(".previous").click(function () {

            current_fs = $(this).parent();
            previous_fs = $(this).parent().prev();

            //Remove class active
            $("#progressbar li").eq($("fieldset").index(current_fs)).removeClass("active");

            //show the previous fieldset
            previous_fs.show();

            //hide the current fieldset with style
            current_fs.animate({
                opacity: 0
            }, {
                step: function (now) {
                    console.log(now);
                    // for making fielset appear animation
                    opacity = 1 - now;

                    current_fs.css({
                        'display': 'none',
                        'position': 'relative'
                    });
                    previous_fs.css({
                        'opacity': opacity
                    });
                },
                duration: 500
            });
            setProgressBar(--current);
        });

        function setProgressBar(curStep) {
            var percent = parseFloat(100 / steps) * curStep;
            percent = percent.toFixed();
            $(".progress-bar")
                .css("width", percent + "%")
        }

        $(".submit").click(function () {
            return false;
        })

    });
})
