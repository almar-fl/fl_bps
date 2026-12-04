
$(function () {
    var personalNoUtil = '';
    var existingNoUtil = '';
    var otherInfoNoUtil = '';

    var model = new Vue({
        el: '#createProspectModel',
        data: {
            APIURLMap: mapAPI,
            APIURL: pscAPI,
            Projects: [],
            ProjectCode: '',
            ExistingCustomerInfo: {
                PANo: '',
                Project: '',
                IsCustomerExisting: false,
                EmailAddress: '',
                FirstName: '',
                LastName: '',
                MobileNo: ''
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
                MobileNo: '',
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
        },
        methods: {
            GetProjects: function () {
                axios.get('../../api/Administration/GetCustomerListReportFilter')
                    .then(response => {
                        var mapItemProjects = $.map(response.data.Projects, function (item) {
                            return result = {
                                Text: item,
                                Value: item
                            };
                        });

                        this.ProjectCode = response.data.Projects[0];
                        this.Projects = mapItemProjects;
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
                    axios.get('/api/Administration/GetCountryList')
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
            ClearValues: function () {
                //this.ProjectCode = "BAC"
                this.PurchaseAgreementNumber = ""
                this.OrderReference1 = ""
                this.OrderReference2 = ""
                //$('#SalesDate').val('');
            },
            CreateProspect: function () {
                this.ResultMessage.Messages = [];
                this.ResultMessage.IsSuccessful = false;
                var isValid = true;

                if (!this.ExistingCustomerInfo.IsCustomerExisting) {
                    var errorModel = this.ErrorModel;
                    var personalInfo = this.PersonalInfo;

                    //Field Number 1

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

                    if (app.notNullOrUndefined(this.PersonalInfo.MobileNo) && app.stringNotNullorEmpty(this.PersonalInfo.MobileNo)) {
                        this.ErrorModel.MobileNo = '';
                    } else {
                        isValid = false;
                        this.ErrorModel.MobileNo = 'Mobile Number is required.';
                    }

                    if (app.notNullOrUndefined(this.PersonalInfo.EmailAddress) && app.stringNotNullorEmpty(this.PersonalInfo.EmailAddress)) {
                        this.ErrorModel.EmailAddress = '';
                    } else {
                        isValid = false;
                        this.ErrorModel.EmailAddress = 'Email Address is required.';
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

                this.ResultMessage.Messages = [];
                this.ResultMessage.IsSuccessful = false;
                var isValid = true;

                if (!this.ExistingCustomerInfo.IsCustomerExisting) {

                    //Field Number 2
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
                }
            },
        },
        mounted: function () {
            this.GetProjects();
            this.GetMasterData();

            $('#SalesDate').datepicker({
                changeMonth: true,
                changeYear: true
            });

            $('.date').mask('00/00/0000');
        },
        watch: {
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
            }
        }
    });
})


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