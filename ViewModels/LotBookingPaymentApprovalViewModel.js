$(function () {

    var formData = new FormData();
    var model = new Vue({
        el: '#lotBookingApprovalModel',
        data: {
            APIURL: pscAPI,
            CurrentUser: currentUser,
            ProjectCode: '',
            CancelledReferenceNo: '',
            CancelledLot: '',
            LotBookingId: '',
            Projects: [],
            ApprovalList: [],
            BillingDetails: [],
            Customer: [],
            PaymentPlan: [],
            AllAgents: [],
            TableFilterModel: {
                SearchTerm: undefined,
                NumberOfRows: 10,
                PageIndex: 0,
                TotalRows: 0,
                Project: 'ORA'
            },
            Provinces: [],
            TownCities: [],
            Districts: [],
            Barangays: [],
            Nationalities: [],
            CivilStatus: [],
            Genders: [],
            Countries: [],
            PostalAddressTypes: [],
            RequiredParameter: {
                CustomerId: '',
                Provinces: [],
                TownCities: [],
                TownCitiesId: '',
                Districts: [],
                Barangays: [],
                Nationalities: [],
                CivilStatus: [],
                Genders: [],
                Countries: [],
                PostalAddressTypes: [],
                PlaceOfBirth: '',
            },
            ErrorModel: {
                Provinces: '',
                TownCities: '',
                TownCitiesId: '',
                Districts: '',
                Barangays: '',
                Nationalities: '',
                CivilStatus: '',
                Genders: '',
                Countries: '',
                PostalAddressTypes: '',
                PlaceOfBirth: '',
            },
            LotBooking: {
                CustomerID: '',
                CustomerName: '',
                Lot: '',
                NetTotalPrice1: 0,
                DiscountOne: 0,
                DiscountTwo: 0,
                NetTotalPrice2: 0,
                MCFReserved: 0,
                VATAccrued: 0,
                LotListPrice: 0,
                AgentId: '',
                AgentName: '',
                AgentLevel: '',
                PaymentPlanId: '',
                PaymentPlan: '',
                PaymentPlanDescription: '',
            },
            NoCivilStatus: false,
            NoNationality: false,
            NoGender: false,
            NoProvince: false,
            NoCity: false,
            NoBarangay: false,
            NoPostalAddress: false,
            NoPlaceOfBirth: false,
            Username: '',
            SelectedCustomer: [],
            isDisabled: false,
            SelectedLotBooking: [],
            IsMultiple: false,
            Collectors: [],
            CollectorsDetail: [],
            SelectedCollector: '',
            isCheckAll: false,
            CurrentPA: '',
            PurchaseAgreementNumberList: [],
            NetComm: [],
            SelectedNetComm: 0,
            ExpiredApprovalList: [],
            ManualPAList: [],
            IsManualPA: false,
            ManualPANo: '',
        },
        methods: {
            GetFilters: function () {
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
                        this.GetAgentByProjectCode(this.ProjectCode);
                        this.GetPaymentPlan(this.ProjectCode);
                        this.GetCurrentNumberSeries();
                        this.GetList();
                    });
            },
            ChangeProject: function () {
                this.TableFilterModel.Project = this.ProjectCode;
                this.GetAgentByProjectCode(this.ProjectCode);
                this.GetPaymentPlan(this.ProjectCode);
                this.GetCurrentNumberSeries();
            },
            CheckLotApprovalExpiredTransactions: function () {
                axios.get('../../api/Administration/CheckLotApprovalExpiredTransactions?projectCode=' + this.TableFilterModel.Project)
                    .then(response => {
                        appNotifier.Show(response.data.IsSuccessful ? 'success' : 'error', response.data.IsSuccessful ? 'Lot Booking Payment Approval Succesful' : 'Lot Booking Payment Approval Failed', response.data.Messages);
                        if (response.data.IsSuccessful) {
                            this.GetList();
                            this.GetCurrentNumberSeries();
                        }
                    });
            },
            GetList: function () {
                $('#loading-wrapper').fadeIn();
                var model = this;
                model.TableFilterModel.Project = model.ProjectCode;
                axios.post('../../api/Administration/GetListLotBookingPaymentApprovalTable', model.TableFilterModel)
                    .then(response => {

                        var ManualPAList = [];
                        $.each(response.data.Data, function (i, v) {
                            ManualPAList.push({
                                Index: i,
                                IsManualPA: false,
                                ManualPANo: ''
                            });
                        });
                        this.ManualPAList = ManualPAList;

                        this.ApprovalList = response.data.Data;
                        this.TableFilterModel.PageIndex = response.data.PageIndex;
                        this.TableFilterModel.TotalRows = response.data.TotalRows
                        this.GetCurrentNumberSeries();
                    });
            },
            GetExpiredList: function () {
                $('#loading-wrapper').fadeIn();
                var model = this;
                model.TableFilterModel.Project = model.ProjectCode;
                axios.post('../../api/Administration/GetExpiredPaymentApprovals', model.TableFilterModel)
                    .then(response => {
                        this.ExpiredApprovalList = response.data.Data;
                    });
            },
            RetrieveExpiredTransaction: function (Id) {      
                axios.get('../../api/Administration/RetrieveExpiredTransaction?Id=' + Id)
                    .then(response => {
                            appNotifier.Show(response.data.IsSuccessful ? 'success' : 'error', response.data.IsSuccessful ? 'Lot Booking Retrieval Success' : 'Lot Booking Retrieval Failed', response.data.Messages);
                            if (response.data.IsSuccessful) {
                                this.GetList();
                                this.GetExpiredList();
                            }
                    });
            },
            TablePageClick: function (val) {
                this.TableFilterModel.PageIndex = val;
                this.GetList();
            },
            TableNextPage: function (val) {
                this.TableFilterModel.PageIndex = this.TableFilterModel.PageIndex + (val ? 1 : -1);
                this.GetList();
            },

            //Start - Supplying null parameters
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

                this.RequiredParameter.TownCities = '';
                this.RequiredParameter.Districts = '';
                this.RequiredParameter.Barangays = '';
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
                        this.RequiredParameter.TownOrCityCode = TownOrCityCode;
                    });
            },
            SetTownOrCities: function () {
                this.GetTownOrCities();
                this.GetDistricts();
                this.GetBarangays();
                this.Districts = [];
                this.Barangays = [];
                this.RequiredParameter.Districts = '';
                this.RequiredParameter.Barangays = '';
            },
            GetDistricts: function () {
                axios.get(this.APIURL + 'api/Reference/GetDistrictsByTownCity?townCity=' + this.RequiredParameter.TownCities)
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
                axios.get(this.APIURL + 'api/Reference/GetBarangaysDistrictsBy?townCity=' + this.RequiredParameter.TownCities)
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
            //End - Supplying null parameters

            SetApprove: function (LotBookingId, Username, SelectedNetComm, IsManualPA, ManualPANo) {
                this.SelectedNetComm = SelectedNetComm;
                this.LotBookingId = LotBookingId;
                this.Username = Username;
                this.IsManualPA = IsManualPA;
                this.ManualPANo = ManualPANo;
                this.IsMultiple = false;

                Swal.fire({
                    title: 'Warning!',
                    text: 'Are you sure do you want to approve this lot booking?',
                    icon: 'warning',
                    confirmButtonColor: '#6bd098',
                    cancelButtonColor: '#ef8157',
                    confirmButtonText: 'YES',
                    cancelButtonText: 'NO',
                    allowOutsideClick: false, // Disable clicking outside to close
                    backdrop: true, // Show backdrop
                    showCancelButton: true, // Ensure this is set to true
                }).then((result) => {
                    if (result.isConfirmed) {
                        this.Approve();
                    }
                    else {
                    }
                });
            },
            SetMultipleApprove: function () {
                this.IsMultiple = true;

                Swal.fire({
                    title: 'Warning!',
                    text: 'Are you sure do you want to approve this lot booking?',
                    icon: 'warning',
                    confirmButtonColor: '#6bd098',
                    cancelButtonColor: '#ef8157',
                    confirmButtonText: 'YES',
                    cancelButtonText: 'NO',
                    allowOutsideClick: false, // Disable clicking outside to close
                    backdrop: true, // Show backdrop
                    showCancelButton: true, // Ensure this is set to true
                }).then((result) => {
                    if (result.isConfirmed) {
                        this.Approve();
                    }
                    else {
                    }
                });
            },
            Approve: function () {
                formData.delete('tempLotBooking');

                if (this.IsMultiple == true) {
                    var paramheader = {
                        IsMultiple: this.IsMultiple,
                        TempLotBookings: this.SelectedLotBooking,
                    }
                    formData.append('tempLotBooking', JSON.stringify(paramheader));

                    axios.post('../../api/Administration/ApproveLotPayment', formData)
                        .then(response => {
                            var data = response.data;
                            appNotifier.Show(response.data.IsSuccessful ? 'success' : 'error', response.data.IsSuccessful ? 'Lot Booking Payment Approval Successful' : 'Lot Booking Payment Approval Failed', response.data.Messages);
                            if (response.data.IsSuccessful) {
                                this.isCheckAll = false;
                                this.GetList();
                                this.GetCurrentNumberSeries();
                            }
                            if (data.NoCivilStatus || data.NoNationality || data.NoGender || data.NoProvince || data.NoCity || data.NoBarangay || data.NoPostalAddress || data.NoPlaceOfBirth) {
                                this.NoCivilStatus = data.NoCivilStatus;
                                this.NoNationality = data.NoNationality;
                                this.NoGender = data.NoGender;
                                this.NoProvince = data.NoProvince;
                                this.NoCity = data.NoCity;
                                this.NoBarangay = data.NoBarangay;
                                this.NoPostalAddress = data.NoPostalAddress;
                                this.NoPlaceOfBirth = data.NoPlaceOfBirth;

                                axios.get('../../api/Administration/GetCustomerUsingUsername?username=' + this.Username)
                                    .then(response => {
                                        this.SelectedCustomer = response.data;

                                        this.RequiredParameter.CustomerId = this.SelectedCustomer.Id;
                                        this.RequiredParameter.CivilStatus = this.SelectedCustomer.CivilStatusIdKey;
                                        this.RequiredParameter.Nationalities = this.SelectedCustomer.NationalityIdKey;
                                        this.RequiredParameter.Genders = this.SelectedCustomer.Gender;
                                        this.RequiredParameter.Provinces = this.SelectedCustomer.ProvinceIdKey;
                                        this.RequiredParameter.TownCities = this.SelectedCustomer.TownCityIdKey;
                                        this.RequiredParameter.Barangays = this.SelectedCustomer.BarangayIdKey;
                                        this.RequiredParameter.PostalAddressTypes = this.SelectedCustomer.PostalAddressTypeIdKey;
                                        this.RequiredParameter.PlaceOfBirth = this.SelectedCustomer.PlaceOfBirth;

                                        //Get 
                                        this.GetProvinces();
                                        this.GetTownOrCities();
                                        this.GetBarangays();
                                    });

                                $("#NoCustomerInformationModal").modal();
                            }
                        });

                }
                else {
                    var SelectedApprovedList = [];

                    SelectedApprovedList.push({
                        Id: this.LotBookingId,
                        NetComm: this.SelectedNetComm,
                        IsManualPA: this.IsManualPA,
                        ManualPANo: this.ManualPANo,
                    });

                    var paramheader = {
                        IsMultiple: this.IsMultiple,
                        TempLotBookings: SelectedApprovedList,
                    }
                    formData.append('tempLotBooking', JSON.stringify(paramheader));
                    axios.post('../../api/Administration/ApproveLotPayment', formData)
                        .then(response => {
                            var data = response.data;
                            appNotifier.Show(response.data.IsSuccessful ? 'success' : 'error', response.data.IsSuccessful ? 'Lot Booking Payment Approval Successful' : 'Lot Booking Payment Approval Failed', response.data.Messages);
                            if (response.data.IsSuccessful) {
                                this.isCheckAll = false;
                                this.GetList();
                                this.GetCurrentNumberSeries();
                            }

                            if (data.NoCivilStatus || data.NoNationality || data.NoGender || data.NoProvince || data.NoCity || data.NoBarangay || data.NoPostalAddress || data.NoPlaceOfBirth) {
                                this.NoCivilStatus = data.NoCivilStatus;
                                this.NoNationality = data.NoNationality;
                                this.NoGender = data.NoGender;
                                this.NoProvince = data.NoProvince;
                                this.NoCity = data.NoCity;
                                this.NoBarangay = data.NoBarangay;
                                this.NoPostalAddress = data.NoPostalAddress;
                                this.NoPlaceOfBirth = data.NoPlaceOfBirth;

                                axios.get('../../api/Administration/GetCustomerUsingUsername?username=' + this.Username)
                                    .then(response => {
                                        this.SelectedCustomer = response.data;

                                        this.RequiredParameter.CustomerId = this.SelectedCustomer.Id;
                                        this.RequiredParameter.CivilStatus = this.SelectedCustomer.CivilStatusIdKey;
                                        this.RequiredParameter.Nationalities = this.SelectedCustomer.NationalityIdKey;
                                        this.RequiredParameter.Genders = this.SelectedCustomer.Gender;
                                        this.RequiredParameter.Provinces = this.SelectedCustomer.ProvinceIdKey;
                                        this.RequiredParameter.TownCities = this.SelectedCustomer.TownCityIdKey;
                                        this.RequiredParameter.Barangays = this.SelectedCustomer.BarangayIdKey;
                                        this.RequiredParameter.PostalAddressTypes = this.SelectedCustomer.PostalAddressTypeIdKey;
                                        this.RequiredParameter.PlaceOfBirth = this.SelectedCustomer.PlaceOfBirth;

                                        //Get 
                                        this.GetProvinces();
                                        this.GetTownOrCities();
                                        this.GetBarangays();
                                    });

                                $("#NoCustomerInformationModal").modal();
                            }
                        });
                }
                this.SelectedLotBooking = [];
            },
            UpdateCustomer: function () {
                var isValid = true;
                if (!app.stringNotNullorEmpty(this.RequiredParameter.CivilStatus)) {
                    isValid = false;
                    this.ErrorModel.CivilStatus = 'Civil Status is required';
                }
                else {
                    this.ErrorModel.CivilStatus = '';
                }
                if (!app.stringNotNullorEmpty(this.RequiredParameter.Nationalities)) {
                    isValid = false;
                    this.ErrorModel.Nationalities = 'Nationality is required';
                }
                else {
                    this.ErrorModel.Nationalities = '';
                }
                if (!app.stringNotNullorEmpty(this.RequiredParameter.Genders)) {
                    isValid = false;
                    this.ErrorModel.Genders = 'Gender is required';
                }
                else {
                    this.ErrorModel.Genders = '';
                }
                if (!app.stringNotNullorEmpty(this.RequiredParameter.Provinces)) {
                    isValid = false;
                    this.ErrorModel.Provinces = 'Province is required';
                }
                else {
                    this.ErrorModel.Provinces = '';
                }
                if (!app.stringNotNullorEmpty(this.RequiredParameter.TownCities)) {
                    isValid = false;
                    this.ErrorModel.TownCities = 'Town/City is required';
                }
                else {
                    this.ErrorModel.TownCities = '';
                }
                if (!app.stringNotNullorEmpty(this.RequiredParameter.Barangays)) {
                    isValid = false;
                    this.ErrorModel.Barangays = 'Barangay is required';
                }
                else {
                    this.ErrorModel.Barangays = '';
                }
                if (!app.stringNotNullorEmpty(this.RequiredParameter.PostalAddressTypes)) {
                    isValid = false;
                    this.ErrorModel.PostalAddressTypes = 'Mailing Option is required';
                }
                else {
                    this.ErrorModel.PostalAddressTypes = '';
                }
                if (!app.stringNotNullorEmpty(this.RequiredParameter.PlaceOfBirth)) {
                    isValid = false;
                    this.ErrorModel.PlaceOfBirth = 'Place of Birth is required';
                }
                else {
                    this.ErrorModel.PlaceOfBirth = '';
                }

                if (isValid) {
                    var param = {
                        Id: this.RequiredParameter.CustomerId,
                        CivilStatusIdKey: this.RequiredParameter.CivilStatus,
                        NationalityIdKey: this.RequiredParameter.Nationalities,
                        Gender: this.RequiredParameter.Genders,
                        ProvinceIdKey: this.RequiredParameter.Provinces,
                        TownCityIdKey: this.RequiredParameter.TownCities,
                        BarangayIdKey: this.RequiredParameter.Barangays,
                        PostalAddressTypeIdKey: this.RequiredParameter.PostalAddressTypes,
                        PlaceOfBirth: this.RequiredParameter.PlaceOfBirth
                    };

                    axios.post('../../api/Administration/UpdateCustomerMissingDetails', param)
                        .then(response => {
                            appNotifier.Show(response.data.IsSuccessful ? 'success' : 'error', response.data.IsSuccessful ? 'Lot Booking Payment Approval Successful' : 'Lot Booking Payment Approval Failed', response.data.Messages);
                            if (response.data.IsSuccessful) {
                                this.Approve();
                                this.GetList();
                                this.GetCurrentNumberSeries();
                            }
                        });
                    $("#NoCustomerInformationModal").modal('hide');
                }
            },
            SetViewLotBooking: function (LotBookingId) {
                this.LotBookingId = LotBookingId;
                this.GetCustomerID();
                this.GetTempLotBooking();
            },
            GetCustomerID: function (LotBookingId) {
                axios.get('../../api/Administration/GetCustomerID?LotBookingId=' + this.LotBookingId)
                    .then(response => {
                        this.LotBooking.CustomerID = '../../FileStash/CustomerID/' + response.data.ID_path + '.png';
                    });
            },
            GetTempLotBooking: function () {
                axios.get('../../api/Administration/GetTempLotBooking?LotBookingId=' + this.LotBookingId)
                    .then(response => {
                        this.BillingDetails = response.data.BookingInvoices;
                        this.Customer = response.data.Customer

                        //Set value on parameter
                        this.LotBooking.CustomerName = this.Customer.FirstName + ' ' + this.Customer.MiddleName + ' ' + this.Customer.LastName;
                        this.GetLot(response.data.LotId, response.data.LotKey, response.data.ProjectCode);

                        this.LotBooking.NetTotalPrice1 = parseFloat(response.data.TotalPriceAmount) - parseFloat(response.data.InventoryDiscount);
                        this.LotBooking.NetTotalPrice2 = parseFloat(response.data.InventoryDiscount) + parseFloat(response.data.DiscountOne) + parseFloat(response.data.DiscountTwo);

                        this.LotBooking.DiscountOne = response.data.DiscountOne;
                        this.LotBooking.DiscountTwo = response.data.DiscountTwo;
                        this.LotBooking.MCFReserved = response.data.MCFReserved;
                        this.LotBooking.VATAccrued = response.data.VATOne;
                        this.LotBooking.LotListPrice = response.data.LotListPrice;

                        //console.log(this.LotBooking)
                        //console.log(this.LotBooking.CollectorId +'_'+ this.LotBooking.CollectorKey)

                        this.GetAgent(response.data.AgentId, response.data.AgentKey, response.data.ProjectCode);
                        this.GetDefaultCollector();

                        this.LotBooking.PaymentPlanId = response.data.PaymentPlanId;
                        this.GetPaymentPlan(response.data.ProjectCode);


                        setTimeout(function () {
                            $('#AgentTable').DataTable({
                                retrieve: true,
                            });
                        }, 0);
                    });
            },
            GetLot: function (LotId, LotKey, ProjectCode) {
                axios.get(pscAPI + '/api/Reference/GetLot?id=' + LotId + '_' + LotKey + '&projectCode=' + ProjectCode)
                    .then(response => {
                        this.LotBooking.Lot = response.data.LotDescription;
                    });
            },
            CloseViewModal: function () {
                $("#viewModal").modal('hide');
            },
            ChangeCollector: function () {
                axios.get('../../api/Administration/ChangeCollector?CollectorIdKey=' + this.SelectedCollector + '&LotBookingId=' + this.LotBookingId)
                    .then(response => {
                        appNotifier.Show(response.data.IsSuccessful ? 'success' : 'error', response.data.IsSuccessful ? 'Collector Update Successful' : 'Collector Update Failed', response.data.Messages);
                        if (response.data.IsSuccessful) {
                            this.GetList();
                            this.GetCurrentNumberSeries();
                        }
                    });
            },
            GetDefaultCollector: function () {
                axios.get('../../api/Administration/GetDefaultCollector?LotBookingId=' + this.LotBookingId)
                    .then(response => {
                        this.GetCollector();
                        this.SelectedCollector = response.data.CollectorId + '_' + response.data.CollectorKey;
                    });
            },
            GetCollector: function () {
                var CollectorDetailList = [];

                axios.get('https://system.forestlakeparks.com:8081/api/Reference/GetCollectorsByProjectPortal?projectCode=' + this.ProjectCode)
                    .then(response => {
                        $.each(response.data, function (i, v) {
                            axios.get('https://system.forestlakeparks.com:8081/api/Reference/GetCollectorDetailByCollectorIdKey?id=' + v.ComposedId)
                                .then(response => {

                                    if (v.ComposedId == response.data.Collector.Id + '_' + response.data.Collector.Key) {
                                        CollectorDetailList.push({
                                            Id: response.data.ComposedId,
                                            Code: v.Code,
                                            CollectorName: response.data.CollectorName,
                                            CollectorDetailId: response.data.Id,
                                            CollectorDetailKey: response.data.Key,
                                        });
                                    }
                                });
                        });
                        this.Collectors = CollectorDetailList;
                    });
            },
            ChangeAgent: function (AgentId, AgentKey, ProjectCode) {
                axios.get('../../api/Administration/UpdateAgentLotBooking?AgentId=' + AgentId + '&AgentKey=' + AgentKey + '&LotBookingId=' + this.LotBookingId)
                    .then(response => {
                        if (response.data.IsSuccessful) {
                            axios.get(pscAPI + '/api/Reference/GetAgentByIdProjectCode?id=' + AgentId + '_' + AgentKey + '&projectCode=' + ProjectCode)
                                .then(response => {
                                    console.log(response.data)
                                    this.LotBooking.AgentId = response.data[0].AgentId;
                                    this.LotBooking.AgentName = response.data[0].FirstName + ' ' + response.data[0].MiddleName + ' ' + response.data[0].Surname;
                                });
                            $("#changeAgentModal").modal('hide');
                            this.SetViewLotBooking(this.LotBookingId);

                            setTimeout(function () {
                                $("#openViewModalButton").click();
                            }, 500);

                            this.GetCurrentNumberSeries();
                        }
                    });
            },
            GetAgent: function (AgentId, AgentKey, ProjectCode) {
                axios.get(pscAPI + '/api/Reference/GetAgentByIdProjectCode?id=' + AgentId + '_' + AgentKey + '&projectCode=' + ProjectCode)
                    .then(response => {
                        this.LotBooking.AgentId = response.data[0].AgentId;
                        this.LotBooking.AgentName = response.data[0].FirstName + ' ' + response.data[0].MiddleName + ' ' + response.data[0].Surname;
                    });
            },
            GetAgentByProjectCode: function (ProjectCode) {
                axios.get(pscAPI + '/api/Reference/GetAgentByProjectCode?&projectCode=' + ProjectCode)
                    .then(response => {
                        var SCList = [];
                        $.each(response.data, function (i, v) {
                            if (v.AgentLevelCode == "SC") {
                                SCList.push({
                                    Id: v.Id,
                                    Key: v.Key,
                                    ProjectCode: v.ProjectCode,
                                    AgentId: v.AgentId,
                                    FullName: v.FullName,
                                });
                            }
                        });

                        this.AllAgents = SCList;
                    });
            },
            GetPaymentPlan: function (ProjectCode) {
                axios.get(pscAPI + '/api/Reference/GetProjectPaymentPlansForOnline?projectCode=' + ProjectCode)
                    .then(response => {
                        var paymenPlanId = this.LotBooking.PaymentPlanId;
                        var paymentPlan = "";
                        var paymentPlanDescription = "";
                        $.each(response.data, function (i, v) {
                            if (v.PaymentPlan.Id == paymenPlanId) {
                                paymentPlan = v.Code;
                                paymentPlanDescription = v.Description;
                            }

                        });
                        this.LotBooking.PaymentPlan = paymentPlan;
                        this.LotBooking.PaymentPlanDescription = paymentPlanDescription;
                    });
            },
            SetExtend: function (LotBookingId) {

                this.LotBookingId = LotBookingId;

                Swal.fire({
                    title: 'Warning!',
                    text: 'Are you sure do you want to extend this lot booking?',
                    icon: 'warning',
                    confirmButtonColor: '#6bd098',
                    cancelButtonColor: '#ef8157',
                    confirmButtonText: 'YES',
                    cancelButtonText: 'NO',
                    allowOutsideClick: false, // Disable clicking outside to close
                    backdrop: true, // Show backdrop
                    showCancelButton: true, // Ensure this is set to true
                }).then((result) => {
                    if (result.isConfirmed) {
                        this.Extend();
                    }
                    else {
                    }
                });
            },
            Extend: function () {
                axios.get('../../api/Administration/ExtendLotPayment?LotBookingId=' + this.LotBookingId)
                    .then(response => {
                        appNotifier.Show(response.data.IsSuccessful ? 'success' : 'error', response.data.IsSuccessful ? 'Lot Booking Payment Extension Succesful' : 'Lot Booking Payment Extension Failed', response.data.Messages);
                        if (response.data.IsSuccessful) {
                            this.GetList();
                            this.GetCurrentNumberSeries();
                        }
                    });

            },
            SetCancelled: function (ReferenceNo, LotDescription) {
                this.CancelledReferenceNo = ReferenceNo;
                this.CancelledLot = LotDescription;
                this.IsMultiple = false;


                Swal.fire({
                    title: 'Warning!',
                    text: 'Are you sure do you want to cancel this lot booking?',
                    icon: 'warning',
                    confirmButtonColor: '#6bd098',
                    cancelButtonColor: '#ef8157',
                    confirmButtonText: 'YES',
                    cancelButtonText: 'NO',
                    allowOutsideClick: false, // Disable clicking outside to close
                    backdrop: true, // Show backdrop
                    showCancelButton: true, // Ensure this is set to true
                }).then((result) => {
                    if (result.isConfirmed) {
                        this.Cancel();
                    }
                    else {
                    }
                });
            },
            SetMultipleCancelled: function () {
                this.IsMultiple = true;

                Swal.fire({
                    title: 'Warning!',
                    text: 'Are you sure do you want to cancel this lot booking?',
                    icon: 'warning',
                    confirmButtonColor: '#6bd098',
                    cancelButtonColor: '#ef8157',
                    confirmButtonText: 'YES',
                    cancelButtonText: 'NO',
                    allowOutsideClick: false, // Disable clicking outside to close
                    backdrop: true, // Show backdrop
                    showCancelButton: true, // Ensure this is set to true
                }).then((result) => {
                    if (result.isConfirmed) {
                        this.Cancel();
                    }
                    else {
                    }
                });
            },
            SelectAll: function () {
                this.isCheckAll = !this.isCheckAll;
                this.SelectedLotBooking = [];

                if (this.isCheckAll) {
                    for (let i in this.ApprovalList) {
                        this.SelectedLotBooking.push({
                            Id: this.ApprovalList[i].Id,
                            IsManualPA: this.ManualPAList[i].IsManualPA,
                            ManualPANo: this.ManualPAList[i].ManualPANo,
                            NetComm: 0
                        });
                    }
                }
            },
            UpdateSelectAll: function () {
                if (this.SelectedLotBooking.length == this.ApprovalList.length) {
                    this.isCheckAll = true;
                } else {
                    this.isCheckAll = false;
                }
            },
            Cancel: function () {

                if (this.IsMultiple == true) {
                    var CancelledList = [];

                    $.each(this.SelectedLotBooking, function (i, v) {
                        CancelledList.push({
                            Id: v
                        });
                        this.SelectedLotBooking = CancelledList;
                    });

                    CancelledList.forEach((value, index) => {
                        $('#loading-wrapper').fadeIn();
                        axios.get('../../api/Administration/CancelLotPayment?ReferenceNo=&LotDescription=&TempLotBookingId=' + value.Id)
                            .then(response => {
                                //console.log(response.data)
                                appNotifier.Show(response.data.IsSuccessful ? 'success' : 'error', response.data.IsSuccessful ? 'Lot Booking Payment Cancellation Succesful' : 'Lot Booking Payment Cancellation Failed', response.data.Messages);
                                if (response.data.IsSuccessful) {
                                    this.GetList();
                                }
                            });
                    });
                }
                else {
                    axios.get('../../api/Administration/CancelLotPayment?ReferenceNo=' + this.CancelledReferenceNo + '&LotDescription=' + this.CancelledLot + '&TempLotBookingId=')
                        .then(response => {
                            appNotifier.Show(response.data.IsSuccessful ? 'success' : 'error', response.data.IsSuccessful ? 'Lot Booking Payment Cancellation Succesful' : 'Lot Booking Payment Cancellation Failed', response.data.Messages);
                            if (response.data.IsSuccessful) {
                                this.GetList();
                            }
                        });

                }
            },
            GetCurrentNumberSeries: function () {
                axios.get(this.APIURL + '/api/Reference/GetNumberSeriesControlByProject?code=PANo&projectCode=' + this.ProjectCode)
                    .then(response => {
                        this.CurrentPA = response.data.Series;
                    });
            },
            UpdatePASeries: function () {
                var param = {
                    projectCode: this.ProjectCode,
                    series: this.CurrentPA
                };
                axios.post(this.APIURL + '/api/Reference/UpdatePaSeries_Portal', param)
                    .then(response => {
                        appNotifier.Show(response.data.IsSuccess ? 'success' : 'error', response.data.IsSuccess ? 'Purchase Agreement Number Update Successful' : 'Purchase Agreement Number Update Failed', [response.data.Message]);
                        if (response.data.IsSuccess) {
                            this.GetList();
                            this.GetCurrentNumberSeries();
                        }
                    });
            },
        },
        mounted: function () {
            $('[data-toggle="tooltip"]').tooltip();
            this.GetFilters();
            this.GetProvinces();
            this.GetNationalities();
            this.GetCivilStatus();
            this.GetGenders();
            this.GetCountries();
            this.GetPostalAddressTypes();


            this.RequiredParameter.CivilStatus = '';
            this.RequiredParameter.Nationalities = '';
            this.RequiredParameter.Genders = '';
            this.RequiredParameter.Provinces = '';
            this.RequiredParameter.TownCities = '';
            this.RequiredParameter.Districts = '';
            this.RequiredParameter.Barangays = '';
            this.RequiredParameter.PostalAddressTypes = '';
        },
        watch: {
            'ProjectCode': function () {
                this.TableFilterModel.PageIndex = 0;
                this.debouncedGetList();
            },
            'TableFilterModel.SearchTerm': function () {
                this.TableFilterModel.PageIndex = 0;
                this.debouncedGetList();
            },
            'TableFilterModel.NumberOfRows': function (val) {
                this.TableFilterModel.NumberOfRows = val;
                this.TableFilterModel.TotalRows = 0;
                this.debouncedGetList();
            }
        },
        computed: {
        },
        created: function () {

            this.debouncedGetList = _.debounce(this.GetList, 500);

        }
    });
})