$(function () {
    var model = new Vue({
        el: '#agentModel',
        data: {
            APIURL: pscAPI,
            GlobalAgentCode:'',
            PSCAgent: [],
            GlobalAgentList: [],
            TemporaryGlobalAgentList: [],
            AgentCode: [],
            AgentLevel: [],
            SuperiorSites: [],
            Superiors: [],
            Provinces: [],
            TownCities: [],
            Districts: [],
            Barangays: [],
            PostalCode: [],
            Nationalities: [],
            Nationalities: [],
            CivilStatus: [],
            Genders: [],
            Countries: [],
            PostalAddressTypes: [],
            IsInternationalAddress: false,
            IsSave: false,
            IsEdit: false,

            PSCAgent: {
                AgentId: '',
                AgentCode: '',
            },

            AgentModel: {
                Id:'',
                Key:'',
                AgentId:'',
                AgentLevel: [],
                AgentLevelCode: '',
                FirstName: '',
                MiddleName: '',
                LastName: '',
                PRCLicence: '',
                SuperiorSites: [],
                Superiors: [],
                SuperiorsFirstName: '',
                SuperiorsMiddleName: '',
                SuperiorsSurname: '',
                SuperiorsId: '',
                SuperiorsKey: '',
                SuperiorsCode: '',
                SuperiorsLevel: '',
                SuperiorsLevelCode: '',
                Countries: [],
                InternationalAddress: '',
                Provinces: [],
                TownCities: [],
                TownCitiesId: '',
                Districts: [],
                Barangays: [],
                PostalCode: '',
                Street: '',
                Nationalities: [],
                BirthDate: '',
                BirthPlace: '',
                CivilStatus: [],
                Genders: [],
                TINNo: '',
                TelephoneNo: '',
                EmailAddress: '',
                MobileNo: '',
                ReceiveSmsUpdate: '',
                PostalAddressTypes: [],
                DateRecruited: '',
                IdPath: '',
                HasSalesExperience: false,
                SalesExperience: '',
            },
            Param: {
                AgentLevelCode:'',
            },
            ErrorModel: {
                AgentLevel: '',
                FirstName: '',
                MiddleName: '',
                LastName: '',
                Provinces: '',
                TownCities: '',
                Barangays: '',
                PostalCode: '',
                Countries: '',
                InternationalAddress: '',
                Nationalities: '',
                BirthDate: '',
                BirthPlace: '',
                CivilStatus: '',
                Genders: '',
                PostalAddressTypes: '',
                DateRecruited: '',
                IdPath: '',
                HasSalesExperience: false,
                SalesExperience: '',
            },
            TableFilterModel: {
                SearchTerm: '',
                NumberOfRows: 10,
                PageIndex: 0,
                TotalRows: 0,
            },
            TemporaryTableFilterModel: {
                SearchTerm: '',
                NumberOfRows: 10,
                PageIndex: 0,
                TotalRows: 0,
            },
        },
        methods: {
            GetGlobalAgentList: function () {
                var model = this;
                axios.post('../../api/Administration/GetListGlobalAgent', model.TableFilterModel)
                    .then(response => {
                        this.GlobalAgentList = response.data.Data;
                        this.TableFilterModel.PageIndex = response.data.PageIndex;
                        this.TableFilterModel.TotalRows = response.data.TotalRows;
                    });
            },
            TablePageClick: function (val) {
                this.TableFilterModel.PageIndex = val;
                this.GetGlobalAgentList();
            },
            TableNextPage: function (val) {
                this.TableFilterModel.PageIndex = this.TableFilterModel.PageIndex + (val ? 1 : -1);
                this.GetGlobalAgentList();
            },

            GetTemporaryGlobalAgentList: function () {
                var model = this;
                axios.post('../../api/Administration/GetListTemporaryGlobalAgent', model.TemporaryTableFilterModel)
                    .then(response => {
                        this.TemporaryGlobalAgentList = response.data.Data;
                        this.TemporaryTableFilterModel.PageIndex = response.data.PageIndex;
                        this.TemporaryTableFilterModel.TotalRows = response.data.TotalRows;
                    });
            },
            TemporaryTablePageClick: function (val) {
                this.TemporaryTableFilterModel.PageIndex = val;
                this.GetTemporaryGlobalAgentList();
            },
            TemporaryTableNextPage: function (val) {
                this.TemporaryTableFilterModel.PageIndex = this.TemporaryTableFilterModel.PageIndex + (val ? 1 : -1);
                this.GetTemporaryGlobalAgentList();
            },
            GetGlobalAgentCodePSC: function () {
                axios.get(this.APIURL + 'api/Reference/GetAgentByIdProjectCode?Id=' + this.PSCAgent.AgentId + '&projectCode=BAC')
                    .then(response => {
                        const AgentCode = response.data.map(({ AgentId }) => AgentId);
                        this.PSCAgent.AgentCode = AgentCode.toString();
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

                        this.AgentLevel = mapItem;
                    });
            },
            SetAgentLevels: function () {
                this.AgentModel.SuperiorSites = '';
                this.AgentModel.Superiors = '';
                this.AgentModel.SuperiorsCode = '';
                this.AgentModel.SuperiorsId = '';
                this.AgentModel.SuperiorsLevel = '';
                this.GetSuperiors();
            },
            //GetSuperiorSites: function () {
            //    axios.get(this.APIURL + 'api/Reference/GetProjectsForMasterFile')
            //        .then(response => {
            //            var projects = Enumerable.From(response.data)
            //                .OrderBy(function (x) {
            //                    return x.Surname;
            //                })
            //                .ToArray();

            //            var mapItem = $.map(projects, function (item) {
            //                return result = {
            //                    Id: item.Id,
            //                    Key: item.CompositeKey,
            //                    ComposedId: item.ComposedId,
            //                    Code: item.Code,
            //                    Description: item.Description,
            //                };
            //            });

            //            this.SuperiorSites = mapItem;
            //        });
            //},
            //SetSuperiorSites: function () {
            //    this.GetSuperiors();
            //    this.Superiors = [];
            //    this.AgentModel.Superiors = '';
            //    this.AgentModel.SuperiorsId = '';
            //    this.AgentModel.SuperiorsLevel = '';
            //},
            //GetSuperiors: function () {
            //    axios.get(this.APIURL + 'api/Reference/GetAgentByProjectCode?projectCode=' + this.AgentModel.SuperiorSites.Code)
            //        .then(response => {
            //            var projects = Enumerable.From(response.data)
            //                .OrderBy(function (x) {
            //                    return x.Surname;
            //                })
            //                .ToArray();

            //            var mapItem = $.map(projects, function (item) {
            //                return result = {
            //                    Id: item.Id,
            //                    Key: item.CompositeKey,
            //                    ComposedId: item.ComposedId,
            //                    FirstName: item.FirstName,
            //                    MiddleName: item.MiddleName,
            //                    Surname: item.Surname,
            //                    AgentId: item.AgentId,
            //                    AgentLevelCode: item.AgentLevelCode
            //                };
            //            });

            //            this.Superiors = mapItem;
            //        });
            //},
            GetSuperiors: function () {
                axios.get('../../api/Administration/GetAllGlobalAgent')
                    .then(response => {
                        if (app.notNullOrUndefined(response.data)) {
                            this.Superiors = response.data;
                        }
                    });
            },
            SetSuperiors: function () {

                var superiorId = this.AgentModel.Superiors.slice(0, -9);
                axios.get('../../api/Administration/GetListGlobalAgentById?id=' + superiorId)
                    .then(response => {
                        if (response.data.AgentId != '') {
                            this.AgentModel.Superiors = response.data.AgentId + "_" + response.data.AgentKey;
                            this.AgentModel.SuperiorsFirstName = response.data.FirstName;
                            this.AgentModel.SuperiorsMiddleName = response.data.MiddleName;
                            this.AgentModel.SuperiorsSurname = response.data.Surname;
                            this.AgentModel.SuperiorsId = response.data.AgentId;
                            this.AgentModel.SuperiorsKey = response.data.AgentKey;
                            this.AgentModel.SuperiorsCode = response.data.AgentCode;
                            this.AgentModel.SuperiorsLevel = response.data.AgentLevel;
                            var superiorLevelCode = response.data.AgentLevel;
                            if (superiorLevelCode == "dbe6272d-447d-4a9a-8ebc-ece588ae5d74_20150724") {
                                this.AgentModel.SuperiorsLevelCode = "Agency Manager";
                            }
                            else if (superiorLevelCode == "a1aabf91-188c-4754-9fcd-78eef275512b_20150724") {
                                this.AgentModel.SuperiorsLevelCode = "Unit Manager";

                            }
                            else if (superiorLevelCode == "4165e019-b73c-4d48-9c71-88badc8c369c_20150724") {
                                this.AgentModel.SuperiorsLevelCode = "Sales Director";
                            }
                            else {
                                this.AgentModel.SuperiorsLevelCode = "Sales Consultant";
                            }
                        }
                    });
            },
            GetProvinces: function () {
                axios.get(this.APIURL + 'api/Reference/GetProvincesForMasterFile')
                    .then(response => {
                        var projects = Enumerable.From(response.data)
                            .OrderBy(function (x) {
                                return x.Code;
                            })
                            .ToArray();

                        var mapItem = $.map(projects, function (item) {
                            return result = {
                                Id: item.Id,
                                Key: item.CompositeKey,
                                ComposedId: item.ComposedId,
                                Text: item.Name,
                                Value: item.Code,
                            };
                        });

                        this.Provinces = mapItem;
                    });
            },
            SetProvinces: function () {
                this.GetProvinces();
                this.GetTownOrCities();
                this.TownCities = [];
                this.Districts = [];
                this.Barangays = [];
                this.AgentModel.TownCities = '';
                this.AgentModel.Districts = '';
                this.AgentModel.Barangays = '';
            },
            GetTownOrCities: function () {
                axios.get(this.APIURL + 'api/Reference/GetTownOrCitiesForMasterFile')
                    .then(response => {
                        var projects = Enumerable.From(response.data)
                            .OrderBy(function (x) {
                                return x.Code;
                            })
                            .ToArray();

                        var mapItem = $.map(projects, function (item) {
                            return result = {
                                Id: item.Id,
                                Key: item.CompositeKey,
                                ComposedId: item.ComposedId,
                                Text: item.Name,
                                Value: item.Code,
                                Province: item.Province,
                                ProvinceId: item.Province.Id,
                                ProvinceKey: item.Province.Key,
                                ProvinceComposedId: item.Province.Id + "_" + item.Province.Key,
                            };
                        });
                        this.TownCities = mapItem;
                        const TownOrCityCode = response.data.map(({ Code }) => Code);
                        this.AgentModel.TownOrCityCode = TownOrCityCode;
                    });
            },
            SetTownOrCities: function () {
                this.GetTownOrCities();
                this.GetDistricts();
                this.GetBarangays();
                this.Districts = [];
                this.Barangays = [];
                this.AgentModel.Districts = '';
                this.AgentModel.Barangays = '';
            },
            GetDistricts: function () {
                axios.get(this.APIURL + 'api/Reference/GetDistrictsByTownCity?townCity=' + this.AgentModel.TownCities)
                    .then(response => {
                        var projects = Enumerable.From(response.data)
                            .OrderBy(function (x) {
                                return x.Code;
                            })
                            .ToArray();

                        var mapItem = $.map(projects, function (item) {
                            return result = {
                                Id: item.Id,
                                Key: item.CompositeKey,
                                ComposedId: item.ComposedId,
                                Text: item.Name,
                                Value: item.Code,
                                TownOrCity: item.TownOrCityCode,
                                TownOrCityId: item.TownOrCity.Id,
                                TownOrCityKey: item.TownOrCity.Key,
                                TownOrCityComposedId: item.TownOrCity.Id + "_" + item.TownOrCity.Key,
                            };
                        });

                        this.Districts = mapItem;
                    });
            },
            GetBarangays: function () {
                axios.get(this.APIURL + 'api/Reference/GetBarangaysDistrictsBy?townCity=' + this.AgentModel.TownCities)
                    .then(response => {
                        var projects = Enumerable.From(response.data.Barangays)
                            .OrderBy(function (x) {
                                return x.Code;
                            })
                            .ToArray();

                        var mapItem = $.map(projects, function (item) {
                            return result = {
                                Id: item.Id,
                                Key: item.CompositeKey,
                                ComposedId: item.ComposedId,
                                Text: item.Name,
                                Value: item.Code,
                                TownOrCity: item.TownOrCityCode,
                                PostalCode: item.PostalCode
                            };
                        });
                        this.Barangays = mapItem;
                    });
            },
            SetPostalCode: function () {
                this.AgentModel.PostalCode = 0;
            },
            GetNationalities: function () {
                axios.get(this.APIURL + 'api/Reference/GetNationalities')
                    .then(response => {
                        var projects = Enumerable.From(response.data)
                            .OrderBy(function (x) {
                                return x.Code;
                            })
                            .ToArray();

                        var mapItem = $.map(projects, function (item) {
                            return result = {
                                Id: item.Id,
                                Key: item.CompositeKey,
                                ComposedId: item.ComposedId,
                                Text: item.Description,
                                Value: item.Code,
                            };
                        });

                        this.Nationalities = mapItem;
                    });
            },
            GetCivilStatus: function () {
                axios.get(this.APIURL + 'api/Reference/GetCivilStatuses')
                    .then(response => {
                        var projects = Enumerable.From(response.data)
                            .OrderBy(function (x) {
                                return x.Code;
                            })
                            .ToArray();

                        var mapItem = $.map(projects, function (item) {
                            return result = {
                                Id: item.Id,
                                Key: item.CompositeKey,
                                ComposedId: item.ComposedId,
                                Text: item.Description,
                                Value: item.Code,
                            };
                        });

                        this.CivilStatus = mapItem;
                    });
            },
            GetGenders: function () {
                axios.get(this.APIURL + 'api/Reference/GetGenders')
                    .then(response => {
                        var projects = Enumerable.From(response.data)
                            .OrderBy(function (x) {
                                return x.Code;
                            })
                            .ToArray();

                        var mapItem = $.map(projects, function (item) {
                            return result = {
                                Id: item.Id,
                                Key: item.CompositeKey,
                                ComposedId: item.ComposedId,
                                Text: item.Description,
                                Value: item.Code,
                            };
                        });

                        this.Genders = mapItem;
                    });
            },
            GetCountries: function () {
                axios.get('https://portal.forestlakeparks.com/api/Administration/GetCountryList')
                    .then(response => {
                        var projects = Enumerable.From(response.data)
                            .OrderBy(function (x) {
                                return x.Surname;
                            })
                            .ToArray();

                        var mapItem = $.map(projects, function (item) {
                            return result = {
                                Id: item.Id,
                                Key: item.CompositeKey,
                                Text: item.Text,
                                Value: item.Value,
                                ComposedId: item.ComposedId,
                            };
                        });

                        this.Countries = mapItem;
                    });
            },
            GetPostalAddressTypes: function () {
                axios.get(this.APIURL + 'api/Reference/GetPostalAddressTypes')
                    .then(response => {
                        var projects = Enumerable.From(response.data)
                            .OrderBy(function (x) {
                                return x.Code;
                            })
                            .ToArray();

                        var mapItem = $.map(projects, function (item) {
                            return result = {
                                Id: item.Id,
                                Key: item.CompositeKey,
                                ComposedId: item.ComposedId,
                                Text: item.Description,
                                Value: item.Code,
                            };
                        });

                        this.PostalAddressTypes = mapItem;
                    });
            },
            ViewValues: function () {
            },
            GetAgentCode: function () {
                axios.get('../../api/Administration/GetGlobalAgentCount')
                    .then(response => {
                        this.GlobalAgentCode = response.data.AgentCount;
                    });
            },
            EditGlobalAgent: function (id) {
                this.ClearValues();
                this.IsEdit = true;
                this.IsSave = false;
                axios.get(this.APIURL + 'api/Reference/GetAgentByIdProjectCode?Id=' + id + '&projectCode=BAC')
                    .then(response => {

                        //Agent Level
                        const AgentLevel = response.data.map(({ AgentLevel }) => AgentLevel);
                        const AgentLevelId = AgentLevel.map(({ Id }) => Id);
                        const AgentLevelKey = AgentLevel.map(({ Key }) => Key);
                        const AgentLevelCode = response.data.map(({ AgentLevelCode }) => AgentLevelCode);

                        //Province
                        const Province = response.data.map(({ Province }) => Province);
                        const ProvinceId = Province.map(({ Id }) => Id);
                        const ProvinceKey = Province.map(({ Key }) => Key);

                        //Town or City
                        const TownOrCity = response.data.map(({ TownOrCity }) => TownOrCity);
                        const TownOrCityId = TownOrCity.map(({ Id }) => Id);
                        const TownOrCityKey = TownOrCity.map(({ Key }) => Key);

                        //District
                        //const District = response.data.map(({ District }) => District);
                        //const DistrictId = District.map(({ Id }) => Id);
                        //const DistrictKey = District.map(({ Key }) => Key);

                        //Barangays
                        const Barangay = response.data.map(({ Barangay }) => Barangay);
                        const BarangayId = Barangay.map(({ Id }) => Id);
                        const BarangayKey = Barangay.map(({ Key }) => Key);

                        //Nationalities
                        const Nationality = response.data.map(({ Nationality }) => Nationality);
                        const NationalityId = Nationality.map(({ Id }) => Id);
                        const NationalityKey = Nationality.map(({ Key }) => Key);

                        //CivilStatus
                        const CivilStatus = response.data.map(({ CivilStatus }) => CivilStatus);
                        const CivilStatusId = CivilStatus.map(({ Id }) => Id);
                        const CivilStatusKey = CivilStatus.map(({ Key }) => Key);

                        //PostalAddressType
                        const PostalAddressType = response.data.map(({ PostalAddressType }) => PostalAddressType);
                        const PostalAddressTypeId = PostalAddressType.map(({ Id }) => Id);
                        const PostalAddressTypeKey = PostalAddressType.map(({ Key }) => Key);

                        const Gender = response.data.map(({ Gender }) => Gender);
                        const ReceiveSmsUpdate = response.data.map(({ ReceiveSmsUpdate }) => ReceiveSmsUpdate);
                        const DateOfBirth = response.data.map(({ DateOfBirth }) => DateOfBirth);
                        const DateRecruitedString = response.data.map(({ DateRecruitedString }) => DateRecruitedString);

                        this.AgentModel.AgentLevel = AgentLevelId + '_' + AgentLevelKey;
                        this.AgentModel.Provinces = ProvinceId + '_' + ProvinceKey;
                        this.AgentModel.TownCities = TownOrCityId + '_' + TownOrCityKey;
                        //this.AgentModel.Districts = DistrictId + '_' + DistrictKey;
                        this.AgentModel.Barangays = BarangayId + '_' + BarangayKey;
                        this.AgentModel.Nationalities = NationalityId + '_' + NationalityKey;
                        $('#BirthDate').val(moment(DateOfBirth).format('L'));
                        this.AgentModel.CivilStatus = CivilStatusId + '_' + CivilStatusKey;
                        this.AgentModel.Genders = Gender.toString();
                        this.AgentModel.ReceiveSmsUpdate = true;
                        this.AgentModel.PostalAddressTypes = PostalAddressTypeId + '_' + PostalAddressTypeKey;
                        $('#DateRecruited').val(DateRecruitedString);

                        this.GetTownOrCities();
                        this.GetDistricts();
                        this.GetBarangays();
                    });

                axios.get('../../api/Administration/GetListGlobalAgentById?id=' + id)
                    .then(response => {
                        if (response.data.InternationalAddress == '') {
                            this.IsInternationalAddress = false;
                        }
                        else {
                            this.IsInternationalAddress = true;
                        }
                        this.AgentModel.Id = response.data.AgentId;
                        this.AgentModel.Key = response.data.AgentKey;
                        this.AgentModel.AgentId = response.data.AgentCode;
                        this.AgentModel.FirstName = response.data.FirstName;
                        this.AgentModel.MiddleName = response.data.MiddleName;
                        this.AgentModel.LastName = response.data.Surname;
                        this.AgentModel.PRCLicence = response.data.PRCLicenseNumber;

                        //Get Superior Details
                        if (response.data.Superior != undefined) {
                            var superiorId = response.data.Superior.slice(0, -9);
                            axios.get('../../api/Administration/GetListGlobalAgentById?id=' + superiorId)
                                .then(response => {
                                    this.AgentModel.Superiors = response.data.AgentId + "_" + response.data.AgentKey;
                                    this.AgentModel.SuperiorsFirstName = response.data.FirstName;
                                    this.AgentModel.SuperiorsMiddleName = response.data.MiddleName;
                                    this.AgentModel.SuperiorsSurname = response.data.Surname;
                                    this.AgentModel.SuperiorsId = response.data.AgentId;
                                    this.AgentModel.SuperiorsKey = response.data.AgentKey;
                                    this.AgentModel.SuperiorsCode = response.data.AgentCode;
                                    this.AgentModel.SuperiorsLevel = response.data.AgentLevel;
                                    var superiorLevelCode = response.data.AgentLevel;
                                    if (superiorLevelCode == "dbe6272d-447d-4a9a-8ebc-ece588ae5d74_20150724") {
                                        this.AgentModel.SuperiorsLevelCode = "Agency Manager";
                                    }
                                    else if (superiorLevelCode == "a1aabf91-188c-4754-9fcd-78eef275512b_20150724") {
                                        this.AgentModel.SuperiorsLevelCode = "Unit Manager";

                                    }
                                    else if (superiorLevelCode == "4165e019-b73c-4d48-9c71-88badc8c369c_20150724") {
                                        this.AgentModel.SuperiorsLevelCode = "Sales Director";
                                    }
                                    else {
                                        this.AgentModel.SuperiorsLevelCode = "Sales Consultant";
                                    }
                                });
                        }

                        this.AgentModel.Countries = response.data.Country;
                        this.AgentModel.InternationalAddress = response.data.InternationalAddress;
                        this.AgentModel.PostalCode = '0';
                        this.AgentModel.Street = response.data.Street;

                        this.AgentModel.BirthPlace = response.data.PlaceOfBirth;
                        this.AgentModel.TINNo = response.data.TinNumber;
                        this.AgentModel.TelephoneNo = response.data.TelephoneNumber;
                        this.AgentModel.EmailAddress = response.data.EmailAddress;
                        this.AgentModel.MobileNo = response.data.MobileNumber;

                    });

                this.GetSuperiors();
                $('#agent-modal').modal('toggle');
            },
            ViewTemporaryAgent: function (id) {
                this.ClearValues();
                this.IsEdit = false;
                this.IsSave = false;
                axios.get('../../api/Administration/GetTemporaryAgentById?id=' + id)
                    .then(response => {

                        this.AgentModel.AgentLevel = response.data.AgentLevel;
                        this.AgentModel.Provinces = response.data.Province;
                        this.AgentModel.TownCities = response.data.TownOrCity;
                        //this.AgentModel.Districts = DistrictId + '_' + DistrictKey;
                        this.AgentModel.Barangays = response.data.Barangay;
                        this.AgentModel.Nationalities = response.data.Nationality;
                        $('#BirthDate').val(moment(response.data.DateOfBirth).format('L'));
                        this.AgentModel.CivilStatus = response.data.CivilStatus;
                        this.AgentModel.Genders = response.data.Gender;
                        this.AgentModel.ReceiveSmsUpdate = true;
                        this.AgentModel.PostalAddressTypes = response.data.PostalAddressType;
                        $('#DateRecruited').val(response.data.DateRecruited);
                        this.AgentModel.IdPath = "../../FileStash/AgentID/" + response.data.IdPath + ".png";
                        this.AgentModel.HasSalesExperience = response.data.HasSalesExperience;
                        this.AgentModel.SalesExperience = response.data.SalesExperience;

                        this.GetTownOrCities();
                        this.GetDistricts();
                        this.GetBarangays();
                    });

                axios.get('../../api/Administration/GetTemporaryAgentById?id=' + id)
                    .then(response => {
                        if (response.data.InternationalAddress == '') {
                            this.IsInternationalAddress = false;
                        }
                        else {
                            this.IsInternationalAddress = true;
                        }
                        this.AgentModel.Id = response.data.AgentId;
                        this.AgentModel.Key = response.data.AgentKey;
                        this.AgentModel.AgentId = response.data.AgentCode;
                        this.AgentModel.FirstName = response.data.FirstName;
                        this.AgentModel.MiddleName = response.data.MiddleName;
                        this.AgentModel.LastName = response.data.Surname;
                        this.AgentModel.PRCLicence = response.data.PRCLicenseNumber;

                        //Get Superior Details
                        if (response.data.Superior != undefined) {
                            var superiorId = response.data.Superior.slice(0, -9);
                            axios.get('../../api/Administration/GetListGlobalAgentById?id=' + superiorId)
                                .then(response => {
                                    this.AgentModel.Superiors = response.data.AgentId + "_" + response.data.AgentKey;
                                    this.AgentModel.SuperiorsFirstName = response.data.FirstName;
                                    this.AgentModel.SuperiorsMiddleName = response.data.MiddleName;
                                    this.AgentModel.SuperiorsSurname = response.data.Surname;
                                    this.AgentModel.SuperiorsId = response.data.AgentId;
                                    this.AgentModel.SuperiorsKey = response.data.AgentKey;
                                    this.AgentModel.SuperiorsCode = response.data.AgentCode;
                                    this.AgentModel.SuperiorsLevel = response.data.AgentLevel;
                                    var superiorLevelCode = response.data.AgentLevel;
                                    if (superiorLevelCode == "dbe6272d-447d-4a9a-8ebc-ece588ae5d74_20150724") {
                                        this.AgentModel.SuperiorsLevelCode = "Agency Manager";
                                    }
                                    else if (superiorLevelCode == "a1aabf91-188c-4754-9fcd-78eef275512b_20150724") {
                                        this.AgentModel.SuperiorsLevelCode = "Unit Manager";

                                    }
                                    else if (superiorLevelCode == "4165e019-b73c-4d48-9c71-88badc8c369c_20150724") {
                                        this.AgentModel.SuperiorsLevelCode = "Sales Director";
                                    }
                                    else {
                                        this.AgentModel.SuperiorsLevelCode = "Sales Consultant";
                                    }
                                });
                        }

                        this.AgentModel.Countries = response.data.Country;
                        this.AgentModel.InternationalAddress = response.data.InternationalAddress;
                        this.AgentModel.PostalCode = '0';
                        this.AgentModel.Street = response.data.Street;

                        this.AgentModel.BirthPlace = response.data.PlaceOfBirth;
                        this.AgentModel.TINNo = response.data.TinNumber;
                        this.AgentModel.TelephoneNo = response.data.TelephoneNumber;
                        this.AgentModel.EmailAddress = response.data.EmailAddress;
                        this.AgentModel.MobileNo = response.data.MobileNumber;

                    });

                this.GetSuperiors();
                $('#agent-modal').modal('toggle');
            },
            RejectTemporaryAgent: function (id) {
                axios.get('../../api/Administration/RejectTemporaryAgent?SelectedId=' + id)
                    .then(response => {
                        appNotifier.Show(response.data.IsSuccessful ? 'success' : 'error', response.data.IsSuccessful ? 'Global Agent Approval Successful' : 'Global Agent Approval Saving Failed', response.data.Messages);
                        if (response.data.IsSuccessful) {
                            this.ClearValues();
                        }
                    });
            },
            ApproveTemporaryAgent: function (id) {
                this.ClearValues();
                axios.get('../../api/Administration/GetTemporaryAgentById?id=' + id)
                    .then(response => {
                        var model = response.data;
                        var param = {
                            SelectedId: id,
                            AgentId: "",
                            FirstName: model.FirstName,
                            MiddleName: model.MiddleName,
                            Surname: model.Surname,
                            SuperiorFirstName: model.SuperiorFirstName,
                            SuperiorMiddleName: model.SuperiorMiddleName,
                            SuperiorSurname: model.SuperiorSurname,
                            SuperiorName: model.SuperiorFirstName + " " + model.SuperiorMiddleName + " " + model.SuperiorSurname,
                            TinNumber: model.TinNumber,
                            TelephoneNumber: model.TelephoneNumber,
                            MobileNumber: model.MobileNumber,
                            EmailAddress: model.EmailAddress,
                            DateRecruited: model.DateRecruited,
                            DateOfBirth: model.DateOfBirth,
                            PlaceOfBirth: model.PlaceOfBirth,
                            AgentLevel: model.AgentLevel,
                            CivilStatus: model.CivilStatus,
                            Nationality: model.Nationality,
                            Gender: model.Gender,
                            PRCLicenseNumber: model.PRCLicenseNumber,
                            PostalAddressType: model.PostalAddressType,
                            Street: model.Street,
                            Barangay: model.Barangay,
                            District: model.District,
                            TownOrCity: model.TownOrCity,
                            Province: model.Province,
                            Project: "",
                            Prospect: "",
                            Superior: model.Superior,
                            ReceiveSmsUpdate: true,
                        };
                        if (model.Superior == '') {
                            //if no superior
                            param.SuperiorFirstName = null;
                            param.SuperiorMiddleName = null;
                            param.SuperiorSurname = null;
                            param.SuperiorName = null;
                            param.Superior = null;
                        }
                        if (model.InternationalAddress == "") {
                            //NA Code
                            param.Province = 'E76386F9-2326-48E1-B051-C88068BB63D9_20170606';
                            param.TownOrCity = '8F6ECB98-E0ED-4154-8D75-F2FFA461BB6E_20170606';
                            param.District = '74E75152-5DF5-430E-98F6-A29213BA2183_20170606';
                            param.Barangay = '6718661E-895B-4BD5-B103-E314B7B39FCC_20170816';
                        }
                        axios.post('../../api/Administration/ApproveGlobalAgent', param)
                            .then(response => {
                                if (response.data.IsSuccessful) {
                                    axios.get(this.APIURL + 'api/Reference/GetAgentByIdProjectCode?Id=' + response.data.AgentId + '&projectCode=BAC')
                                        .then(response => {
                                            if (app.notNullOrUndefined(response.data)) {
                                                var param2 = {
                                                    SelectedId: id,
                                                    AgentId: response.data[0].Id,
                                                    AgentKey: response.data[0].Key,
                                                    AgentCode: response.data[0].AgentId,
                                                    IsApproved: true,
                                                    IsPending: false
                                                };
                                                axios.post('../../api/Administration/UpdateTemporaryGlobalAgent', param2)
                                                    .then(response => {
                                                        appNotifier.Show(response.data.IsSuccessful ? 'success' : 'error', response.data.IsSuccessful ? 'Global Agent Approval Successful' : 'Global Agent Approval Saving Failed', response.data.Messages);
                                                        if (response.data.IsSuccessful) {
                                                            this.ClearValues();
                                                        }
                                                    });
                                            }
                                        });
                                }
                            });
                    });
            },
            SaveAgent: function () {
                var isValid = true;
                var BirthDate = $('#BirthDate').val();
                var DateRecruited = $('#DateRecruited').val();

                if (app.stringNotNullorEmpty(this.AgentModel.AgentLevel == undefined)) {
                    isValid = false;
                    this.ErrorModel.AgentLevel = 'Agent Level is required.';
                } else {
                    this.ErrorModel.AgentLevel = '';
                }
                if (app.stringNotNullorEmpty(this.AgentModel.FirstName == '')) {
                    isValid = false;
                    this.ErrorModel.FirstName = 'First Name is required.';
                } else {
                    this.ErrorModel.FirstName = '';
                }
                if (app.stringNotNullorEmpty(this.AgentModel.MiddleName == '')) {
                    isValid = false;
                    this.ErrorModel.MiddleName = 'Middle Name is required.';
                } else {
                    this.ErrorModel.MiddleName = '';
                }
                if (app.stringNotNullorEmpty(this.AgentModel.LastName == '')) {
                    isValid = false;
                    this.ErrorModel.LastName = 'Last Name is required.';
                } else {
                    this.ErrorModel.LastName = '';
                }
                if (this.IsInternationalAddress == false) {
                    if (app.stringNotNullorEmpty(this.AgentModel.Provinces == undefined) || this.AgentModel.Provinces.length == 0) {
                        isValid = false;
                        this.ErrorModel.Provinces = 'Province is required.';
                    } else {
                        this.ErrorModel.Provinces = '';
                    }
                    if (app.stringNotNullorEmpty(this.AgentModel.TownCities == undefined) || this.AgentModel.TownCities.length == 0) {
                        isValid = false;
                        this.ErrorModel.TownCities = 'Town or City is required';
                    } else {
                        this.ErrorModel.TownCities = '';
                    }
                    if (app.stringNotNullorEmpty(this.AgentModel.Barangays == undefined) || this.AgentModel.Barangays.length == 0) {
                        isValid = false;
                        this.ErrorModel.Barangays = 'Barangay is required';
                    } else {
                        this.ErrorModel.Barangays = '';
                    }
                    if (app.stringNotNullorEmpty(this.AgentModel.PostalCode == undefined)) {
                        isValid = false;
                        this.ErrorModel.PostalCode = 'Postal Code is required';
                    } else {
                        this.ErrorModel.PostalCode = '';
                    }
                }
                if (this.IsInternationalAddress == true) {
                    if (app.stringNotNullorEmpty(this.AgentModel.Countries == undefined)) {
                        isValid = false;
                        this.ErrorModel.Countries = 'Country is required';
                    } else {
                        this.ErrorModel.Countries = '';
                    }
                    if (app.stringNotNullorEmpty(this.AgentModel.InternationalAddress == '')) {
                        isValid = false;
                        this.ErrorModel.InternationalAddress = 'International Address is required';
                    } else {
                        this.ErrorModel.InternationalAddress = '';
                    }
                }
                if (app.stringNotNullorEmpty(this.AgentModel.Nationalities == undefined) || this.AgentModel.Nationalities.length == 0) {
                    isValid = false;
                    this.ErrorModel.Nationalities = 'Nationality is required';
                } else {
                    this.ErrorModel.Nationalities = '';
                }
                if (app.stringNotNullorEmpty(BirthDate == '')) {
                    isValid = false;
                    this.ErrorModel.BirthDate = 'Birth Date is required';
                } else {
                    this.ErrorModel.BirthDate = '';
                }
                if (app.stringNotNullorEmpty(this.AgentModel.BirthPlace == '')) {
                    isValid = false;
                    this.ErrorModel.BirthPlace = 'Birth Place is required';
                } else {
                    this.ErrorModel.BirthPlace = '';
                }
                if (app.stringNotNullorEmpty(this.AgentModel.CivilStatus == undefined) || this.AgentModel.CivilStatus.length == 0) {
                    isValid = false;
                    this.ErrorModel.CivilStatus = 'Civil Status is required';
                } else {
                    this.ErrorModel.CivilStatus = '';
                }
                if (app.stringNotNullorEmpty(this.AgentModel.Genders == undefined) || this.AgentModel.Genders.length == 0) {
                    isValid = false;
                    this.ErrorModel.Genders = 'Gender is required';
                } else {
                    this.ErrorModel.Genders = '';
                }
                if (app.stringNotNullorEmpty(this.AgentModel.PostalAddressTypes == undefined) || this.AgentModel.PostalAddressTypes.length == 0) {
                    isValid = false;
                    this.ErrorModel.PostalAddressTypes = 'Postal Address Type is required';
                } else {
                    this.ErrorModel.PostalAddressTypes = '';
                }
                if (app.stringNotNullorEmpty(DateRecruited == '')) {
                    isValid = false;
                    this.ErrorModel.DateRecruited = 'Date Recruited Type is required';
                } else {
                    this.ErrorModel.DateRecruited = '';
                }

                var param = {
                    AgentId: "",
                    FirstName: this.AgentModel.FirstName,
                    MiddleName: this.AgentModel.MiddleName,
                    Surname: this.AgentModel.LastName,
                    SuperiorFirstName: this.AgentModel.SuperiorsFirstName,
                    SuperiorMiddleName: this.AgentModel.SuperiorsMiddleName,
                    SuperiorSurname: this.AgentModel.SuperiorsSurname,
                    SuperiorName: this.AgentModel.SuperiorsFirstName + " " + this.AgentModel.SuperiorsMiddleName + " " + this.AgentModel.SuperiorsSurname,
                    TinNumber: this.AgentModel.TINNo,
                    TelephoneNumber: this.AgentModel.TelephoneNo,
                    MobileNumber: this.AgentModel.MobileNo,
                    EmailAddress: this.AgentModel.EmailAddress,
                    DateRecruited: DateRecruited,
                    DateOfBirth: BirthDate,
                    PlaceOfBirth: this.AgentModel.BirthPlace,
                    AgentLevel: this.AgentModel.AgentLevel,
                    CivilStatus: this.AgentModel.CivilStatus,
                    Nationality: this.AgentModel.Nationalities,
                    Gender: this.AgentModel.Genders,
                    PRCLicenseNumber: this.AgentModel.PRCLicence,
                    PostalAddressType: this.AgentModel.PostalAddressTypes,
                    Street: this.AgentModel.Street,
                    Barangay: this.AgentModel.Barangays,
                    District: this.AgentModel.Districts,
                    TownOrCity: this.AgentModel.TownCities,
                    Province: this.AgentModel.Provinces,
                    Project: "",
                    Prospect: "",
                    Superior: this.AgentModel.Superiors,
                    ReceiveSmsUpdate: true,
                };
                if (this.AgentModel.SuperiorsId == '') {
                    //if no superior
                    param.SuperiorFirstName = null;
                    param.SuperiorMiddleName = null;
                    param.SuperiorSurname = null;
                    param.SuperiorName = null;
                    param.Superior = null;
                }
                if (this.IsInternationalAddress == true) {
                    //NA Code
                    param.Province = 'E76386F9-2326-48E1-B051-C88068BB63D9_20170606';
                    param.TownOrCity = '8F6ECB98-E0ED-4154-8D75-F2FFA461BB6E_20170606';
                    param.District = '74E75152-5DF5-430E-98F6-A29213BA2183_20170606';
                    param.Barangay = '6718661E-895B-4BD5-B103-E314B7B39FCC_20170816';
                }
                //insert data on portal database
                if (isValid) {

                    axios.post('../../api/Administration/CreateGlobalAgent', param)
                        .then(response => {
                            appNotifier.Show(response.data.IsSuccessful ? 'success' : 'error', response.data.IsSuccessful ? 'Global Agent Saving Successful' : 'Global Agent Saving Failed', response.data.Messages);
                            if (response.data.IsSuccessful) {


                            //set agent code count from portal
                            //axios.get('../../api/Administration/GetGlobalAgentCount')
                            //    .then(response => {
                            //        this.GlobalAgentCode = response.data.AgentCount;
                            //        param.AgentId = response.data.AgentCount;
                            //    });

                                //get agent code from PSC
                                //this.PSCAgent.AgentId = response.data.AgentId;
                                //this.GetGlobalAgentCodePSC();

                                axios.get(this.APIURL + 'api/Reference/GetAgentByIdProjectCode?Id=' + response.data.AgentId + '&projectCode=BAC')
                                    .then(response => {
                                        if (app.notNullOrUndefined(response.data)) {

                                            const AgentId = response.data.map(({ Id }) => Id);
                                            const AgentKey = response.data.map(({ Key }) => Key);
                                            const AgentCode = response.data.map(({ AgentId }) => AgentId);
                                            var AgentCodeTrimmed = AgentCode.toString();

                                            var param2 = {
                                                AgentId: AgentId.toString(),
                                                AgentKey: AgentKey.toString(),
                                                AgentCode: AgentCodeTrimmed.substring(7),
                                                FirstName: this.AgentModel.FirstName,
                                                MiddleName: this.AgentModel.MiddleName,
                                                Surname: this.AgentModel.LastName,
                                                SuperiorFirstName: this.AgentModel.SuperiorsFirstName,
                                                SuperiorMiddleName: this.AgentModel.SuperiorsMiddleName,
                                                SuperiorSurname: this.AgentModel.SuperiorsSurname,
                                                SuperiorName: this.AgentModel.SuperiorsFirstName + " " + this.AgentModel.SuperiorsMiddleName + " " + this.AgentModel.SuperiorsSurname,
                                                TinNumber: this.AgentModel.TINNo,
                                                TelephoneNumber: this.AgentModel.TelephoneNo,
                                                MobileNumber: this.AgentModel.MobileNo,
                                                EmailAddress: this.AgentModel.EmailAddress,
                                                DateRecruited: DateRecruited,
                                                DateOfBirth: BirthDate,
                                                PlaceOfBirth: this.AgentModel.BirthPlace,
                                                AgentLevel: this.AgentModel.AgentLevel,
                                                CivilStatus: this.AgentModel.CivilStatus,
                                                Nationality: this.AgentModel.Nationalities,
                                                Gender: this.AgentModel.Genders,
                                                PRCLicenseNumber: this.AgentModel.PRCLicence,
                                                PostalAddressType: this.AgentModel.PostalAddressTypes,
                                                Street: this.AgentModel.Street,
                                                Barangay: this.AgentModel.Barangays,
                                                District: this.AgentModel.Districts,
                                                TownOrCity: this.AgentModel.TownCities,
                                                Province: this.AgentModel.Provinces,
                                                Project: "",
                                                Prospect: "",
                                                Superior: this.AgentModel.Superiors,
                                                ReceiveSmsUpdate: true,
                                                Country: this.AgentModel.Countries,
                                                InternationalAddress: this.AgentModel.InternationalAddress,
                                            };

                                            if (this.AgentModel.SuperiorsId == '') {
                                                //if no superior
                                                param2.SuperiorFirstName = null;
                                                param2.SuperiorMiddleName = null;
                                                param2.SuperiorSurname = null;
                                                param2.SuperiorName = null;
                                                param2.Superior = null;
                                            }

                                            if (this.IsInternationalAddress == true) {
                                                //NA Code
                                                param2.Province = 'E76386F9-2326-48E1-B051-C88068BB63D9_20170606';
                                                param2.TownOrCity = '8F6ECB98-E0ED-4154-8D75-F2FFA461BB6E_20170606';
                                                param2.District = '74E75152-5DF5-430E-98F6-A29213BA2183_20170606';
                                                param2.Barangay = '6718661E-895B-4BD5-B103-E314B7B39FCC_20170816';
                                            }

                                            axios.post('../../api/Administration/CreatePortalGlobalAgent', param2)
                                                .then(response => {
                                                    appNotifier.Show(response.data.IsSuccessful ? 'success' : 'error', response.data.IsSuccessful ? 'Global Agent Saving Successful' : 'Global Agent Saving Failed', response.data.Messages);
                                                    if (response.data.IsSuccessful) {
                                                        this.ClearValues();
                                                    }
                                                });
                                        }
                                    });
                            }
                        });
                }
            },
            UpdateAgent: function () {
                var isValid = true;
                var BirthDate = $('#BirthDate').val();
                var DateRecruited = $('#DateRecruited').val();

                if (app.stringNotNullorEmpty(this.AgentModel.AgentLevel == undefined)) {
                    isValid = false;
                    this.ErrorModel.AgentLevel = 'Agent Level is required.';
                } else {
                    this.ErrorModel.AgentLevel = '';
                }
                if (app.stringNotNullorEmpty(this.AgentModel.FirstName == '')) {
                    isValid = false;
                    this.ErrorModel.FirstName = 'First Name is required.';
                } else {
                    this.ErrorModel.FirstName = '';
                }
                if (app.stringNotNullorEmpty(this.AgentModel.MiddleName == '')) {
                    isValid = false;
                    this.ErrorModel.MiddleName = 'Middle Name is required.';
                } else {
                    this.ErrorModel.MiddleName = '';
                }
                if (app.stringNotNullorEmpty(this.AgentModel.LastName == '')) {
                    isValid = false;
                    this.ErrorModel.LastName = 'Last Name is required.';
                } else {
                    this.ErrorModel.LastName = '';
                }
                if (this.IsInternationalAddress == false) {
                    if (app.stringNotNullorEmpty(this.AgentModel.Provinces == undefined)) {
                        isValid = false;
                        this.ErrorModel.Provinces = 'Province is required.';
                    } else {
                        this.ErrorModel.Provinces = '';
                    }
                    if (app.stringNotNullorEmpty(this.AgentModel.TownCities == undefined)) {
                        isValid = false;
                        this.ErrorModel.TownCities = 'Town or City is required';
                    } else {
                        this.ErrorModel.TownCities = '';
                    }
                    if (app.stringNotNullorEmpty(this.AgentModel.Barangays == undefined)) {
                        isValid = false;
                        this.ErrorModel.Barangays = 'Barangay is required';
                    } else {
                        this.ErrorModel.Barangays = '';
                    }
                    if (app.stringNotNullorEmpty(this.AgentModel.PostalCode == undefined)) {
                        isValid = false;
                        this.ErrorModel.PostalCode = 'Postal Code is required';
                    } else {
                        this.ErrorModel.PostalCode = '';
                    }
                }
                if (this.IsInternationalAddress == true) {
                    if (app.stringNotNullorEmpty(this.AgentModel.Countries == undefined)) {
                        isValid = false;
                        this.ErrorModel.Countries = 'Country is required';
                    } else {
                        this.ErrorModel.Countries = '';
                    }
                    if (app.stringNotNullorEmpty(this.AgentModel.InternationalAddress == '')) {
                        isValid = false;
                        this.ErrorModel.InternationalAddress = 'International Address is required';
                    } else {
                        this.ErrorModel.InternationalAddress = '';
                    }
                }
                if (app.stringNotNullorEmpty(this.AgentModel.Nationalities == undefined)) {
                    isValid = false;
                    this.ErrorModel.Nationalities = 'Nationality is required';
                } else {
                    this.ErrorModel.Nationalities = '';
                }
                if (app.stringNotNullorEmpty(BirthDate == '')) {
                    isValid = false;
                    this.ErrorModel.BirthDate = 'Birth Date is required';
                } else {
                    this.ErrorModel.BirthDate = '';
                }
                if (app.stringNotNullorEmpty(this.AgentModel.BirthPlace == '')) {
                    isValid = false;
                    this.ErrorModel.BirthPlace = 'Birth Place is required';
                } else {
                    this.ErrorModel.BirthPlace = '';
                }
                if (app.stringNotNullorEmpty(this.AgentModel.CivilStatus == undefined)) {
                    isValid = false;
                    this.ErrorModel.CivilStatus = 'Civil Status is required';
                } else {
                    this.ErrorModel.CivilStatus = '';
                }
                if (app.stringNotNullorEmpty(this.AgentModel.Genders == undefined)) {
                    isValid = false;
                    this.ErrorModel.Genders = 'Gender is required';
                } else {
                    this.ErrorModel.Genders = '';
                }
                if (app.stringNotNullorEmpty(this.AgentModel.PostalAddressTypes == undefined)) {
                    isValid = false;
                    this.ErrorModel.PostalAddressTypes = 'Postal Address Type is required';
                } else {
                    this.ErrorModel.PostalAddressTypes = '';
                }
                if (app.stringNotNullorEmpty(DateRecruited == '')) {
                    isValid = false;
                    this.ErrorModel.DateRecruited = 'Date Recruited Type is required';
                } else {
                    this.ErrorModel.DateRecruited = '';
                }

                var param = {
                    Id: this.AgentModel.Id,
                    Key: this.AgentModel.Key,
                    AgentId: this.AgentModel.AgentId,
                    FirstName: this.AgentModel.FirstName,
                    MiddleName: this.AgentModel.MiddleName,
                    Surname: this.AgentModel.LastName,
                    SuperiorFirstName: this.AgentModel.SuperiorsFirstName,
                    SuperiorMiddleName: this.AgentModel.SuperiorsMiddleName,
                    SuperiorSurname: this.AgentModel.SuperiorsSurname,
                    SuperiorName: this.AgentModel.SuperiorsFirstName + " " + this.AgentModel.SuperiorsMiddleName + " " + this.AgentModel.SuperiorsSurname,
                    TinNumber: this.AgentModel.TINNo,
                    TelephoneNumber: this.AgentModel.TelephoneNo,
                    MobileNumber: this.AgentModel.MobileNo,
                    EmailAddress: this.AgentModel.EmailAddress,
                    DateRecruited: DateRecruited,
                    DateOfBirth: BirthDate,
                    PlaceOfBirth: this.AgentModel.BirthPlace,
                    AgentLevel: this.AgentModel.AgentLevel,
                    CivilStatus: this.AgentModel.CivilStatus,
                    Nationality: this.AgentModel.Nationalities,
                    Gender: this.AgentModel.Genders,
                    PRCLicenseNumber: this.AgentModel.PRCLicence,
                    PostalAddressType: this.AgentModel.PostalAddressTypes,
                    Street: this.AgentModel.Street,
                    Barangay: this.AgentModel.Barangays,
                    District: this.AgentModel.Districts,
                    TownOrCity: this.AgentModel.TownCities,
                    Province: this.AgentModel.Provinces,
                    Project: "",
                    Prospect: "",
                    Superior: this.AgentModel.Superiors,
                    ReceiveSmsUpdate: true,
                };
                if (this.AgentModel.SuperiorsId == '') {
                    //if no superior
                    param.SuperiorFirstName = null;
                    param.SuperiorMiddleName = null;
                    param.SuperiorSurname = null;
                    param.SuperiorName = null;
                    param.Superior = null;
                }
                if (this.IsInternationalAddress == true) {
                    //NA Code
                    param.Province = 'E76386F9-2326-48E1-B051-C88068BB63D9_20170606';
                    param.TownOrCity = '8F6ECB98-E0ED-4154-8D75-F2FFA461BB6E_20170606';
                    param.District = '74E75152-5DF5-430E-98F6-A29213BA2183_20170606';
                    param.Barangay = '6718661E-895B-4BD5-B103-E314B7B39FCC_20170816';
                }
                //insert data on portal database
                if (isValid) {
                    axios.post('../../api/Administration/UpdateGlobalAgent', param)
                        .then(response => {
                            appNotifier.Show(response.data.IsSuccessful ? 'success' : 'error', response.data.IsSuccessful ? 'Global Agent Saving Successful' : 'Global Agent Saving Failed', response.data.Messages);

                            if (response.data.IsSuccessful) {
                                axios.get(this.APIURL + 'api/Reference/GetAgentByIdProjectCode?Id=' + response.data.AgentId + '&projectCode=BAC')
                                    .then(response => {
                                        if (app.notNullOrUndefined(response.data)) {

                                            const AgentId = response.data.map(({ Id }) => Id);
                                            const AgentKey = response.data.map(({ Key }) => Key);
                                            const AgentCode = response.data.map(({ AgentId }) => AgentId);
                                            var AgentCodeTrimmed = AgentCode.toString();

                                            var param2 = {
                                                AgentId: AgentId.toString(),
                                                AgentKey: AgentKey.toString(),
                                                AgentCode: AgentCodeTrimmed.substring(7),
                                                FirstName: this.AgentModel.FirstName,
                                                MiddleName: this.AgentModel.MiddleName,
                                                Surname: this.AgentModel.LastName,
                                                SuperiorFirstName: this.AgentModel.SuperiorsFirstName,
                                                SuperiorMiddleName: this.AgentModel.SuperiorsMiddleName,
                                                SuperiorSurname: this.AgentModel.SuperiorsSurname,
                                                SuperiorName: this.AgentModel.SuperiorsFirstName + " " + this.AgentModel.SuperiorsMiddleName + " " + this.AgentModel.SuperiorsSurname,
                                                TinNumber: this.AgentModel.TINNo,
                                                TelephoneNumber: this.AgentModel.TelephoneNo,
                                                MobileNumber: this.AgentModel.MobileNo,
                                                EmailAddress: this.AgentModel.EmailAddress,
                                                DateRecruited: DateRecruited,
                                                DateOfBirth: BirthDate,
                                                PlaceOfBirth: this.AgentModel.BirthPlace,
                                                AgentLevel: this.AgentModel.AgentLevel,
                                                CivilStatus: this.AgentModel.CivilStatus,
                                                Nationality: this.AgentModel.Nationalities,
                                                Gender: this.AgentModel.Genders,
                                                PRCLicenseNumber: this.AgentModel.PRCLicence,
                                                PostalAddressType: this.AgentModel.PostalAddressTypes,
                                                Street: this.AgentModel.Street,
                                                Barangay: this.AgentModel.Barangays,
                                                District: this.AgentModel.Districts,
                                                TownOrCity: this.AgentModel.TownCities,
                                                Province: this.AgentModel.Provinces,
                                                Project: "",
                                                Prospect: "",
                                                Superior: this.AgentModel.Superiors,
                                                ReceiveSmsUpdate: true,
                                                Country: this.AgentModel.Countries,
                                                InternationalAddress: this.AgentModel.InternationalAddress,
                                            };

                                            if (this.AgentModel.SuperiorsId == '') {
                                                //if no superior
                                                param2.SuperiorFirstName = null;
                                                param2.SuperiorMiddleName = null;
                                                param2.SuperiorSurname = null;
                                                param2.SuperiorName = null;
                                                param2.Superior = null;
                                            }

                                            if (this.IsInternationalAddress == true) {
                                                //NA Code
                                                param2.Province = 'E76386F9-2326-48E1-B051-C88068BB63D9_20170606';
                                                param2.TownOrCity = '8F6ECB98-E0ED-4154-8D75-F2FFA461BB6E_20170606';
                                                param2.District = '74E75152-5DF5-430E-98F6-A29213BA2183_20170606';
                                                param2.Barangay = '6718661E-895B-4BD5-B103-E314B7B39FCC_20170816';
                                            }
                                            axios.post('../../api/Administration/UpdatePortalGlobalAgent', param2)
                                                .then(response => {
                                                    appNotifier.Show(response.data.IsSuccessful ? 'success' : 'error', response.data.IsSuccessful ? 'Global Agent Saving Successful' : 'Global Agent Saving Failed', response.data.Messages);
                                                    if (response.data.IsSuccessful) {
                                                        this.ClearValues();
                                                    }
                                                });
                                        }
                                    });
                            }
                        });
                    $('#agent-modal').modal('hide');
                }
            },
            ClearValues: function () {
                this.GetGlobalAgentList();
                this.GetTemporaryGlobalAgentList();
                $('#agent-modal').modal('hide')

                this.AgentModel.AgentLevel = '';
                this.AgentModel.FirstName = '';
                this.AgentModel.MiddleName = '';
                this.AgentModel.LastName = '';
                this.AgentModel.PRCLicence = '';
                this.AgentModel.Superiors = '';
                this.AgentModel.SuperiorsId = '';
                this.AgentModel.SuperiorsCode = '';
                this.AgentModel.SuperiorsLevel = '';
                this.AgentModel.Countries = '';
                this.AgentModel.InternationalAddress = '';
                this.AgentModel.Provinces = '';
                this.AgentModel.TownCities = '';
                this.AgentModel.Districts = '';
                this.AgentModel.Barangays = '';
                this.AgentModel.PostalCode = '';
                this.AgentModel.Street = '';
                this.AgentModel.Nationalities = '';
                $('#BirthDate').val("");
                this.AgentModel.BirthPlace = '';
                this.AgentModel.CivilStatus = '';
                this.AgentModel.Genders = '';
                this.AgentModel.TINNo = '';
                this.AgentModel.TelephoneNo = '';
                this.AgentModel.EmailAddress = '';
                this.AgentModel.MobileNo = '';
                this.AgentModel.ReceiveSmsUpdate = '';
                this.AgentModel.PostalAddressTypes = '';
                $('#DateRecruited').val("");
            },
            AddAgent: function () {
                this.IsSave = true;
                this.IsEdit = false;
                this.ClearValues();
                $('#agent-modal').modal('toggle');
            },
        },
        mounted: function () {
            this.GetGlobalAgentList();
            this.GetTemporaryGlobalAgentList();
            this.GetAgentLevels();
            //this.GetSuperiorSites();
            this.GetSuperiors();
            this.GetProvinces();
            //this.GetTownOrCities();
            //this.GetDistricts();
            //this.GetBarangays();
            this.GetNationalities();
            this.GetCivilStatus();
            this.GetGenders();
            this.GetCountries();
            this.GetPostalAddressTypes();

            var maxYear = moment().subtract(0, 'year').year();
            var minYear = maxYear - 200;
            $('#BirthDate').datepicker({
                changeMonth: true,
                changeYear: true,
                yearRange: minYear.toString() + ":" + maxYear.toString(),
            });
            $('#DateRecruited').datepicker({
                changeMonth: true,
                changeYear: true,
                yearRange: minYear.toString() + ":" + maxYear.toString(),
            });
            $('.date').mask('00/00/0000');

            //Set value for dropdown
            this.AgentModel.AgentLevel = '';
            //this.AgentModel.SuperiorSites = '';
            this.AgentModel.Superiors = '';
            this.AgentModel.Provinces = '';
            this.AgentModel.TownCities = '';
            this.AgentModel.Districts = '';
            this.AgentModel.Barangays = '';
            this.AgentModel.Nationalities = '';
            this.AgentModel.CivilStatus = '';
            this.AgentModel.Countries = '';
            this.AgentModel.InternationalAddress = '';
            this.AgentModel.Genders = '';
            this.AgentModel.ReceiveSmsUpdate = '';
            this.AgentModel.PostalAddressTypes = '';

        },
        watch: {
            'TableFilterModel.SearchTerm': function () {
                this.TableFilterModel.PageIndex = 0;
                this.debouncedGetList();
            },
            'TableFilterModel.NumberOfRows': function (val) {
                this.TableFilterModel.NumberOfRows = val;
                this.TableFilterModel.TotalRows = 0;

                this.GetGlobalAgentList();
            },
            'TemporaryTableFilterModel.SearchTerm': function () {
                this.TemporaryTableFilterModel.PageIndex = 0;
                this.debouncedTemporaryGetList();
            },
            'TemporaryTableFilterModel.NumberOfRows': function (val) {
                this.TemporaryTableFilterModel.NumberOfRows = val;
                this.TemporaryTableFilterModel.TotalRows = 0;

                this.debouncedTemporaryGetList();
            }
        },
        created: function () {

            this.debouncedGetList = _.debounce(this.GetGlobalAgentList, 500);
            this.debouncedTemporaryGetList = _.debounce(this.GetTemporaryGlobalAgentList, 500);

        }
    });
})
