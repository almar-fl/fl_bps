$(function () {
    loadWidget();
    var model = new Vue({
        el: '#lotSelectionModel',
        data: {
            APIURLMap: mapAPI,
            APIURL: pscAPI,
            LocalURL: 'http://localhost:51470/',
            ImagePath: '',
            TotalAvailable: 0,
            TotalBooked: 0,
            TotalHold: 0,
            Booked: 0,
            Available: 0,
            Hold: 0,
            PhaseSectorLegendPath: '',
            Breadcrumb: {
                SiteSelectionURL: '#',
                SelectedSiteURL: '#',
                SiteParkURL: '#',
                SelectedParkLocation: '',
                SelectedSitePark: '',
                SelectedSite: '',
                SelectedData: ''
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
            NoCivilStatus: false,
            NoNationality: false,
            NoGender: false,
            NoProvince: false,
            NoCity: false,
            NoBarangay: false,
            NoPostalAddress: false,
            NoPlaceOfBirth: false,
            HasNullParameter: false,
            SelectedCustomer: [],
            CartCount: 0,
            TotalLotsAmount: 0,
            CartList: [],
            tempBlockList: [],
            IsBlockedBySalesAdmin: false,
        },
        methods: {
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
            //CheckCustomerIfHasNull: function () {
            //    axios.get('../../api/Transaction/CheckCustomerIfHasNull')
            //        .then(response => {
            //            var data = response.data;
            //            if (data.NoCivilStatus || data.NoNationality || data.NoGender || data.NoProvince || data.NoCity || data.NoBarangay || data.NoPostalAddress) {
            //                this.HasNullParameter = true;

            //                this.NoCivilStatus = data.NoCivilStatus;
            //                this.NoNationality = data.NoNationality;
            //                this.NoGender = data.NoGender;
            //                this.NoProvince = data.NoProvince;
            //                this.NoCity = data.NoCity;
            //                this.NoBarangay = data.NoBarangay;
            //                this.NoPostalAddress = data.NoPostalAddress;
            //                this.NoPlaceOfBirth = data.NoPlaceOfBirth;

            //                axios.get('../../api/Transaction/GetCustomerUsingUsername')
            //                    .then(response => {
            //                        this.SelectedCustomer = response.data;
            //                        console.log(response.data)
            //                        this.RequiredParameter.CustomerId = this.SelectedCustomer.Id;
            //                        this.RequiredParameter.CivilStatus = this.SelectedCustomer.CivilStatusIdKey;
            //                        this.RequiredParameter.Nationalities = this.SelectedCustomer.NationalityIdKey;
            //                        this.RequiredParameter.Genders = this.SelectedCustomer.Gender;
            //                        this.RequiredParameter.Provinces = this.SelectedCustomer.ProvinceIdKey;
            //                        this.RequiredParameter.TownCities = this.SelectedCustomer.TownCityIdKey;
            //                        this.RequiredParameter.Barangays = this.SelectedCustomer.BarangayIdKey;
            //                        this.RequiredParameter.PostalAddressTypes = this.SelectedCustomer.PostalAddressTypeIdKey;
            //                        this.RequiredParameter.PlaceOfBirth = this.SelectedCustomer.PlaceOfBirth;

            //                        //Get 
            //                        this.GetProvinces();
            //                        this.GetTownOrCities();
            //                        this.GetBarangays();
            //                    });

            //                $("#NoCustomerInformationModal").modal();
            //            }
            //        });
            //},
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

                    axios.post('../../api/Transaction/UpdateCustomerMissingDetails', param)
                        .then(response => {
                            appNotifier.Show(response.data.IsSuccessful ? 'success' : 'error', response.data.IsSuccessful ? 'Lot Booking Payment Approval Successful' : 'Lot Booking Payment Approval Failed', response.data.Messages);
                            if (response.data.IsSuccessful) {
                                this.CheckOut();
                            }
                        });
                    $("#NoCustomerInformationModal").modal('hide');
                }
            },
            //End - Supplying null parameters

            SamplePost: function () {
                axios.post(url, param)
                    .then(response => {
                        model.AccountInformations = response.data;
                    });
            },
            GetLotMap: function () {
                var mapModel = this;

                if (app.notNullOrUndefined(pc) && app.notNullOrUndefined(sid)) {

                    axios.all([
                        this.GetImage(),
                        this.GetSectorInfo(),
                        axios.get(mapModel.APIURLMap + 'api/MapMapping/GetSectorMapForViewing?projectCode=' + pc + '&sector=' + sid)

                    ])
                        .then(axios.spread(function (image, sector, response) {
                            if (app.notNullOrUndefined(response.data) && response.data.length > 0) {
                                var notes = [];

                                if (response.data.length > 0) {
                                    mapModel.TotalAvailable = Enumerable.From(response.data).Count(function (x) {
                                        if (app.notNullOrUndefined(x.StatusName)) {
                                            return x.StatusName.toUpperCase() == 'AVAILABLE';

                                            //$.each(this.CartList, function (index, element) {
                                            //    //console.log(element);
                                            //});
                                        };                                       
                                    });
                                    mapModel.TotalBooked = Enumerable.From(response.data).Count(function (x) {
                                        if (app.notNullOrUndefined(x.StatusName)) {
                                            return x.StatusName.toUpperCase() == 'BOOKED';
                                        };
                                    });
                                    mapModel.TotalHold = Enumerable.From(response.data).Count(function (x) {
                                        if (app.notNullOrUndefined(x.StatusName)) {
                                            return x.StatusName.toUpperCase() == 'HOLD';
                                        };
                                    });
                                } else {
                                    mapModel.TotalAvailable = 0;
                                    mapModel.TotalBooked = 0;
                                    mapModel.TotalHold = 0;
                                }

                                $.each(response.data, function (i, v) {
                                    var isBlock = app.notNullOrUndefined(v.BlockId);
                                    var note = '';

                                    if (v.StatusName != 'Available') {
                                        note = '<h5><u>' + v.LotDescription + '</u></h5>' + '</br>' + '<h5 class="text-center"><font color="red">' + v.StatusName + '</font></h5>'
                                    } else {
                                        note = '<div class="row"> <div class="col-lg-12"> <h5><u>' + v.LotDescription + '</u></h5> </div> </div> <div class="row text-center"> <div class="col-lg-12"> <h5 class="font-weight-bold">₱ ' + app.formatNumber(v.LotPrice, 2) + ' </h5> </div> </div> <div class="row"> <div class="col-lg-12"> <h5 class="text-center"><font color="green">' + v.StatusName + '</font></h5> </div> </div> <div class="row text-center"> <div class="col-lg-12"> <input type="button" class="btn btn-primary booking-button" style="width:100%" value="BOOK" /> <input type="hidden" class="lotId" value="' + v.LotId + '_' + v.LotKey + '" /> </div> </div>'
                                    }

                                    notes.push({
                                        x: v.PositionX,
                                        y: v.PositionY,
                                        LotKey: v.LotId + '_' + v.LotKey,
                                        note: note,
                                        IsBlock: isBlock,
                                        StatusName: v.StatusName
                                    })
                                })

                                if (notes.length > 0) {
                                    mapModel.MapCoordinates(notes);
                                }
                            }
                        }));
                }
            },
            GetImage: function () {
                var mapModel = this;
                if (app.notNullOrUndefined(pc) && app.notNullOrUndefined(sid)) {

                    axios.get(mapModel.APIURLMap + 'api/MapMapping/GetSectorMapByProject?projectCode=' + pc + '&sector=' + sid)
                        .then(response => {
                            if (app.notNullOrUndefined(response.data)) {
                                this.ImagePath = mapModel.APIURLMap + 'FileStash/SectorMap/' + response.data.ImageName;
                            } else {
                                this.ImagePath = mapModel.APIURLMap + 'Content/Images/DefaultNoImage.jpg';
                            }
                        });
                } else {
                    this.ImagePath = mapModel.APIURLMap + 'Content/Images/DefaultNoImage.jpg';
                }
            },
            GetSectorInfo: function () {
                if (app.notNullOrUndefined(pc) && app.notNullOrUndefined(sid)) {

                    axios.get(this.APIURL + 'api/Reference/GetSector?id=' + sid + '&projectCode=' + pc)
                        .then(response => {
                            if (app.notNullOrUndefined(response.data)) {
                                var params = app.getURLVariables(window);

                                this.Breadcrumb.SiteSelectionURL = '/LotBooking/ProjectSelection?loc=' + response.data.ProjectLocation;
                                this.Breadcrumb.SiteParkURL = '/LotBooking/SiteParks?pc=' + response.data.ProjectCode;
                                this.Breadcrumb.SelectedSiteURL = app.notNullOrUndefined(lo) && app.stringNotNullorEmpty(lo) ? '/LotBooking/SiteDev?pc=' + pc + '&lo=' + lo : '/LotBooking/SiteDev?pc=' + pc;

                                this.Breadcrumb.SelectedParkLocation = response.data.ProjectLocation;
                                this.Breadcrumb.SelectedSitePark = response.data.ProjectDescription.toUpperCase();
                                this.Breadcrumb.SelectedSite = response.data.ProjectDescription.toUpperCase();
                                this.Breadcrumb.SelectedData = 'PHASE: ' + response.data.PhaseDescription.toUpperCase() + ' / SECTOR: ' + response.data.Description.toUpperCase();

                                var isEstate = params.isEstateLot;
                                if (app.notNullOrUndefined(isEstate) && app.stringNotNullorEmpty(isEstate)) {
                                    isEstate = isEstate.toUpperCase() == 'TRUE' ? true : false;
                                } else {
                                    isEstate = false;
                                }


                                if (isEstate) {
                                    this.PhaseSectorLegendPath = '../../FileStash/Highlights/' + pc + '/Estate/' + response.data.PhaseCode.toUpperCase() + '_' + response.data.Description.toUpperCase() + '.jpg';
                                } else {
                                    this.PhaseSectorLegendPath = '../../FileStash/Highlights/' + pc + '/' + response.data.PhaseCode.toUpperCase() + '_' + response.data.Description.toUpperCase() + '.jpg';
                                }
                            };
                        });
                }
            },
            MapCoordinates: function (notes) {
                var $imgf = $("#mapImage").imgNotes2();
                $imgf.imgNotes2('import', notes)
                $("#mapImage").imgNotes2({
                    onReady: function () {
                        this.import(notes);
                    }
                });
            },
            CheckLotStatus: function (lotIdKey) {
                var lotId = lotIdKey.substring(36, 0);
                axios.get(mapAPI + 'api/mapmapping/GetTempBlockOffListByLotIdProject?LotId=' + lotId + '&ProjectCode=' + pc)
                    .then(response => {
                        console.log(response.data);
                        if (app.notNullOrUndefined(response.data[0])) {
                            appNotifier.Show('error', 'Lot Booking Failed', 'This lot has been blocked recently. Please choose another lot.');
                        }
                        else {
                            var param = {
                                Lot: lotIdKey,
                                ProjectCode: pc
                            };

                            axios.post('../../api/Transaction/CreateTempTransaction', param)
                                .then(response => {
                                    if (!response.data.IsSuccessful) {
                                        appNotifier.Show('error', 'Lot Booking Failed', response.data.Messages);
                                        return false;
                                    } else {
                                        //window.setTimeout(function () { location.reload() }, 3000);
                                        this.LoadCart();
                                        //LoadCartLayout();
                                        //this.CartTest = 'ASDASDXXXXXXXXXX';
                                        //$.ajax({
                                        //    url: '/LotBooking/UpdateCart?pc='+pc+')',
                                        //    dataType: 'html',
                                        //    success: function (result) {
                                        //        console.log("wtf");
                                        //        $('#CartDiv').html(result);
                                        //    }
                                        //});
                                        //window.location.href = '/LotBooking/BookLot?pc=' + pc + '&lotIdKey=' + lotIdKey;
                                    }
                                });
                        }
                    });
            },
            OpenMapHighlight: function () {
                $('#mapLegendModal').modal('show');
            },
            ViewCart: function () {
                $('#cartModal').modal({ backdrop: 'static', keyboard: false });
            },
            ViewCartConfirmation: function () {
                $('#cartModal').modal('hide');
                $('#cartConfirmationModal').modal({ backdrop: 'static', keyboard: false });
            },
            CloseCart: function () {
                setTimeout(function () {
                    $("#cart").removeClass("open-cart-container").addClass("cart-container");
                }, 300);
            },
            RemoveCart: function (id) {
                axios.get('../../api/Transaction/RemoveCart?id=' + id)
                    .then(response => {
                        if (app.notNullOrUndefined(response.data)) {
                            this.LoadCart();
                            //LoadCartLayout();
                        }
                    });
            },
            LoadCart: function () {
                axios.get('../../api/Transaction/GetCartList?pc=' + pc)
                    .then(response => {
                        if (app.notNullOrUndefined(response.data)) {
                            console.log(response.data.Lots)
                            this.CartList = response.data.Lots;
                            this.CartCount = response.data.LotCount;
                            this.TotalLotsAmount = response.data.TotalLotsAmount;
                        }
                    });
            },
            CheckOut: function () {
                this.HasNullParameter = false;

                axios.get('../../api/Transaction/CheckCustomerIfHasNull')
                    .then(response => {
                        var data = response.data;
                        console.log(data)
                        if (data.NoCivilStatus || data.NoNationality || data.NoGender || data.NoProvince || data.NoCity || data.NoBarangay || data.NoPostalAddress || data.NoPlaceOfBirth) {
                            this.HasNullParameter = true;

                            this.NoCivilStatus = data.NoCivilStatus;
                            this.NoNationality = data.NoNationality;
                            this.NoGender = data.NoGender;
                            this.NoProvince = data.NoProvince;
                            this.NoCity = data.NoCity;
                            this.NoBarangay = data.NoBarangay;
                            this.NoPostalAddress = data.NoPostalAddress;
                            this.NoPlaceOfBirth = data.NoPlaceOfBirth;

                            axios.get('../../api/Administration/GetCustomerUsingUsername?username=' + un)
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

                            $("#cartModal").modal('hide');
                            $("#NoCustomerInformationModal").modal();
                        }
                        else {
                            if (this.CartList.length > 0 && this.HasNullParameter == false) {
                                axios.get('../../api/Transaction/CleanCart')
                                    .then(response => {
                                        window.location.href = '/LotBooking/BookLot?pc=' + pc;
                                    });
                            }
                            else if (this.HasNullParameter == true) {
                                $('#closeCart').click();
                            }
                            else {
                                appNotifier.Show('error', 'Lot Booking Failed', 'You cannot proceed to checkout because your cart is empty.');
                                $('#closeCart').click();
                            }

                        }
                    });
            },
            GetTempBlockOffList: function () {
                var sectorId = sid.substring(36, 0);
                axios.get(mapAPI + 'api/mapmapping/GetTempBlockOffListBySectorId?SectorId=' + sectorId)
                    .then(response => {
                        this.TempBlockOffList = response.data;
                    });
            },
            GetLotCount: function () {
                var sectorId = sid.substring(36, 0);

                var param = {
                    Project: pc,
                };
                axios.post(mapAPI + '/api/MapMapping/GetSectorMapList', param)
                    .then(response => {
                        var Booked = 0;
                        var Available = 0;
                        $.each(response.data.statusCounter, function (i, v) {
                            if (v.SectorId == sectorId) {
                                Booked = v.CountBooked;
                                Available = v.CountAvail;
                                Hold = v.CountHold;
                            }
                        });
                        this.Booked = Booked;
                        this.Available = Available;
                        this.Hold = Hold;
                    });
            },
            //ApplyPromo: function (LotDescription, TotalPrice) {
            //    if (app.notNullOrUndefined(LotDescription) && app.notNullOrUndefined(TotalPrice)) {
            //        var Discount = TotalPrice / 10;
            //        var TotalDiscountAmount = TotalPrice - Discount;
            //        var param = {
            //            ProjectCode: pc,
            //            LotDescription: LotDescription,
            //            TotalPrice: TotalDiscountAmount,
            //        }
            //        axios.post(pscAPI + 'api/Reference/UpdateLotPricePromo', param)
            //            .then(response => {
            //                if (response.data.IsSuccess) {
            //                    this.LoadCart();
            //                    alert("Discount applied!")
            //                }
            //            });
            //    }
            //},
        },
        mounted: function () {
            //if (iel == 'False') {
            //    this.GetLotCount();
            //}
            this.LoadCart();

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
            //this.GetTempBlockOffList();
            //setTimeout(function () {
            //    var sectorMapHeight = $('#mapImage').height();
            //    var sectorExtension = 100;
            //    var sectorFinalHeight = sectorMapHeight + sectorExtension;
            //    $('#mapImage').height(sectorFinalHeight);
            //}, 1000);
            $('#sidebarToggle').hide();
            if (window.innerWidth > 770) {
                $("body").toggleClass("sidebar-toggled");
                $(".sidebar").toggleClass("toggled");
                if ($(".sidebar").hasClass("toggled")) {
                    $('.sidebar .collapse').collapse('hide');
                }
            }

            if (app.notNullOrUndefined(pc) && app.notNullOrUndefined(sid)
                && app.stringNotNullorEmpty(pc) && app.stringNotNullorEmpty(sid)) {
                this.GetSectorInfo();
                //this.GetLotMap();
            } else {
                this.ImagePath = this.APIURLMap + 'Content/Images/DefaultNoImage.jpg';
            }

            $('#mapImage').imgViewer2();



        }
    });

 
    function loadWidget() {
        var screenWidth = screen.width;
        $.widget("wgm.imgNotes2", $.wgm.imgViewer2, {
            options: {
                /*
                 *	Default action for addNote callback
                */
                addNote: function (data) {
                    var map = this.map,
                        loc = this.relposToLatLng(data.x, data.y);
                    map.setMaxZoom(1);

                    if (screenWidth <= 480) {
                        map.setZoom(-1);
                    }

                    var iconPath = model.APIURLMap + 'Content/Images/Mapping/white.svg';

                    if (data.StatusName == 'Available') {
                        iconPath = model.APIURLMap + 'Content/Images/Mapping/green.svg';
                    }
                    else if (data.StatusName == 'Reserved Online') {
                        iconPath = model.APIURLMap + 'Content/Images/Mapping/brown.svg';
                    }
                    else if (data.StatusName == 'Booked') {
                        iconPath = model.APIURLMap + 'Content/Images/Mapping/red.svg';
                    }

                    var lotIcon = L.icon({
                        iconUrl: iconPath,
                        iconSize: [12, 12]
                    })

                    var popup = L.responsivePopup().setContent(data.note);

                    var marker = L.marker(loc, { icon: lotIcon }).addTo(map).bindPopup(popup);
                    marker.on("popupopen", function () {

                        $(".booking-button:visible").click(function () {
                            var id = $(this).next('input.lotId').val();
                            model.CheckLotStatus(id);
                        });
                    });

                    var lotId = data.LotKey.substring(36, 0);

                    $.each(tempBlockList, function (i, v) {
                        if (v.LotId == lotId) {
                            iconPath = model.APIURLMap + 'Content/Images/Mapping/red.svg';

                            lotIcon = L.icon({
                                iconUrl: iconPath,
                                iconSize: [12, 12]
                            })

                            popup = L.responsivePopup().setContent('<h5><u>This lot is currently not for sale</u></h5></br><h5 class="text-center"><font color="red">Hold</font></h5>');

                            marker = L.marker(loc, { icon: lotIcon }).addTo(map).bindPopup(popup);
                            marker.on("popupopen", function () {

                                $(".booking-button:visible").click(function () {
                                    var id = $(this).next('input.lotId').val();
                                    model.CheckLotStatus(id);
                                });
                            });
                        }
                    });

                }
            },
            /*
             *	Add notes from a javascript array
             */
            import: function (notes) {
                if (this.ready) {
                    var self = this;
                    $.each(notes, function () {
                        self.options.addNote.call(self, this);
                    });
                }
            }
        });
    }

    function findObject(arr, value) {
        const element = arr.find((value) => {
            return true;
        });
    }

    $(document).ready(function () {

        var mapModel = model;
        var $img = $("#mapImage").imgNotes2({
            onReady: function () {
                var notes = [];

                if (app.notNullOrUndefined(mapList) && mapList.length > 0) {
                    mapModel.TotalAvailable = Enumerable.From(mapList).Count(function (x) {
                        if (app.notNullOrUndefined(x.StatusName)) {
                            return x.StatusName.toUpperCase() == 'AVAILABLE';

                        };
                    });
                    mapModel.TotalBooked = Enumerable.From(mapList).Count(function (x) {
                        if (app.notNullOrUndefined(x.StatusName)) {
                            return x.StatusName.toUpperCase() == 'BOOKED';

                        };
                    });
                    mapModel.TotalHold = Enumerable.From(mapList).Count(function (x) {
                        if (app.notNullOrUndefined(x.StatusName)) {
                            return x.StatusName.toUpperCase() == 'HOLD';
                        };
                    });
                } else {
                    mapModel.TotalAvailable = 0;
                    mapModel.TotalBooked = 0;
                    mapModel.TotalHold = 0;
                }        
                
                $.each(mapList, function (i, v) {
                    var isBlock = app.notNullOrUndefined();
                    var note = '';

                    if (v.StatusName != 'Available') {
                        note = '<h5><u>' + v.LotDescription + '</u></h5>' + '</br>' + '<h5 class="text-center"><font color="red">' + v.StatusName + '</font></h5>'

                    } else {


                        var obj = model.CartList.find(o => o.LotDescription === v.LotDescription);
                       
                      
                        if (typeof obj !== 'undefined')
                        {
                            if (obj.LotDescription === v.LotDescription)
                            {
                                note = '<div class="row"> <div class="col-lg-12"> <h5><u>' + v.LotDescription + '</u></h5> </div> </div> <div class="row text-center"> <div class="col-lg-12"> <h5 class="font-weight-bold">₱ ' + app.formatNumber(v.LotPrice, 2) + ' </h5> </div> </div> <div class="row"> <div class="col-lg-12"> <h5 class="text-center"><font color="green">' + v.StatusName + '</font></h5> </div> </div> <div class="row text-center"> <div class="col-lg-12"> <input type="button" class="btn btn-danger booking-button" disabled style="width:100%" value="Already in Cart" /> <input type="hidden" class="lotId" value="' + v.LotId + '_' + v.LotKey + '" /> </div> </div>'
                            }
                        }
                        else {
                            note = '<div class="row"> <div class="col-lg-12"> <h5><u>' + v.LotDescription + '</u></h5> </div> </div> <div class="row text-center"> <div class="col-lg-12"> <h5 class="font-weight-bold">₱ ' + app.formatNumber(v.LotPrice, 2) + ' </h5> </div> </div> <div class="row"> <div class="col-lg-12"> <h5 class="text-center"><font color="green">' + v.StatusName + '</font></h5> </div> </div> <div class="row text-center"> <div class="col-lg-12"> <input type="button" class="btn btn-custom-success booking-button" style="width:100%" value="+Add to Cart" /> <input type="hidden" class="lotId" value="' + v.LotId + '_' + v.LotKey + '" /> </div> </div>'
                        }
                       
                    }

                    //var isTempBlocked = model.TempBlockOffList.find(o => o.LotId === v.LotId);

                    //if (app.notNullOrUndefined(isTempBlocked)) {
                    //    v.StatusName = "Booked";
                    //}


                    notes.push({
                        x: v.PositionX,
                        y: v.PositionY,
                        LotKey: v.LotId + '_' + v.LotKey,
                        note: note,
                        IsBlock: isBlock,
                        StatusName: v.StatusName
                    });
                });

                this.import(notes);
            }
        });
    });
})