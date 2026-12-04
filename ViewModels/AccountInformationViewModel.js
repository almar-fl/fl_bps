$(function () {

    var model = new Vue({
        el: '#accountInfoModel',
        data: {
            //APIURL: 'http://localhost:51470/',
            APIURLMap: mapAPI,
            APIURL: pscAPI,
            PhaseSectorLegendPath: '',
            ImagePath: '',
            PersonalInfo: {
                Id: 0,
                FirstName: '',
                MiddleName: '',
                LastName: '',
                EmailAddress: '',
                MobileNo: ''
            },
            ResultMessage: {
                Messages: [],
                IsSuccessful: false
            },
            AccountInformations: [],
            TableFilterModel: {
                SearchTerm: undefined,
                NumberOfRows: 5,
                PageIndex: 0,
                TotalRows: 0,
                EmailAddress: '',
                Username: userUN,
                ProjectCodes: userPC
            }
        },
        methods: {
            ShowOtherInfo: function (item) {

                window.location.href = "../Home/OtherInfo?paNo=" + item.PurchaseAgreementNumber + '&pc=' + item.ProjectCode;
            },
            GetCustomerInfo: function () {
                var model = this;

                axios.all([
                    model.GetInfo(),
                    axios.get('../../api/Transaction/GetCustomer?userId=' + uid)
                ])
                    .then(axios.spread(function (tableResult, userInfo) {                       
                        if (app.notNullOrUndefined(userInfo.data)) {
                            var record = userInfo.data;
                            //Personal Info
                            model.PersonalInfo = record;
                            model.PersonalInfo.MobileNo = record.MobileNumber;                           
                        }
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
                        this.PersonalInfoTownCities = [];
                        this.PersonalInfoDistricts = [];
                        this.PersonalInfoBarangays = [];

                        this.PersonalInfoTownCities = SetDropdown(true, list.ToArray());

                    } else {
                        personalInfo.TownCity = undefined;
                        personalInfo.District = undefined;
                        personalInfo.Barangay = undefined;
                        this.PersonalInfoTownCities = [];
                        this.PersonalInfoDistricts = [];
                        this.PersonalInfoBarangays = [];
                    }
                } else {
                    var officeInfo = this.OfficeInfo;
                    if (app.notNullOrUndefined(officeInfo.Province)) {
                        var list = Enumerable.From(this.TownCities)
                            .Where(function (x) {
                                return ((x.Province.Id + '_' + x.Province.Key) == officeInfo.Province);
                            })
                            .OrderBy(function (x) { return x.Code })

                        officeInfo.TownCity = undefined;
                        officeInfo.District = undefined;
                        officeInfo.Barangay = undefined;
                        this.OfficeInfoTownCities = [];
                        this.OfficeInfoDistricts = [];
                        this.OfficeInfoBarangays = [];

                        this.OfficeInfoTownCities = SetDropdown(true, list.ToArray());

                    } else {
                        officeInfo.TownCity = undefined;
                        officeInfo.District = undefined;
                        officeInfo.Barangay = undefined;
                        this.OfficeInfoTownCities = [];
                        this.OfficeInfoDistricts = [];
                        this.OfficeInfoBarangays = [];
                    }
                }
            },
            SetDistrictBarangay: function (isPersonalInfo) {
                if (isPersonalInfo) {
                    var personalInfo = this.PersonalInfo;
                    if (app.notNullOrUndefined(personalInfo.TownCity)) {
                        var listDistrict = Enumerable.From(this.Districts)
                            .Where(function (x) {
                                return ((x.TownOrCity.Id + '_' + x.TownOrCity.Key) == personalInfo.TownCity);
                            })
                            .OrderBy(function (x) { return x.Code })

                        var listBarangays = Enumerable.From(this.Barangays)
                            .Where(function (x) {
                                return ((x.TownOrCity.Id + '_' + x.TownOrCity.Key) == personalInfo.TownCity);
                            })
                            .OrderBy(function (x) { return x.Code })

                        personalInfo.District = undefined;
                        personalInfo.Barangay = undefined;
                        this.PersonalInfoDistricts = [];
                        this.PersonalInfoBarangays = [];

                        this.PersonalInfoDistricts = SetDropdown(true, listDistrict.ToArray());
                        this.PersonalInfoBarangays = SetDropdown(true, listBarangays.ToArray());
                    } else {
                        personalInfo.District = undefined;
                        personalInfo.Barangay = undefined;
                        this.PersonalInfoDistricts = [];
                        this.PersonalInfoBarangays = [];
                    }
                } else {
                    var officeInfo = this.OfficeInfo;
                    if (app.notNullOrUndefined(officeInfo.TownCity)) {
                        var listDistrict = Enumerable.From(this.Districts)
                            .Where(function (x) {
                                return ((x.TownOrCity.Id + '_' + x.TownOrCity.Key) == officeInfo.TownCity);
                            })
                            .OrderBy(function (x) { return x.Code })

                        var listBarangays = Enumerable.From(this.Barangays)
                            .Where(function (x) {
                                return ((x.TownOrCity.Id + '_' + x.TownOrCity.Key) == officeInfo.TownCity);
                            })
                            .OrderBy(function (x) { return x.Code })

                        officeInfo.District = undefined;
                        officeInfo.Barangay = undefined;
                        this.OfficeInfoDistricts = [];
                        this.OfficeInfoBarangays = [];

                        this.OfficeInfoDistricts = SetDropdown(true, listDistrict.ToArray());
                        this.OfficeInfoBarangays = SetDropdown(true, listBarangays.ToArray());
                    } else {
                        officeInfo.District = undefined;
                        officeInfo.Barangay = undefined;
                        this.OfficeInfoDistricts = [];
                        this.OfficeInfoBarangays = [];
                    }
                }
            },
            GetInfo: function () {
                var model = this;

                //axios.post(this.APIURL + 'api/Reference/GetCustomerPortalAccountInfoTable', model.TableFilterModel)
                //    .then(response => {
                //        this.AccountInformations = response.data.Data;
                //        this.TableFilterModel.PageIndex = response.data.PageIndex;
                //        this.TableFilterModel.TotalRows = response.data.TotalRows;
                //    });

                axios.post('../../api/Transaction/GetCustomerPortalAccountInfoTable', model.TableFilterModel)
                    .then(response => {
                        if (app.notNullOrUndefined(response.data)) {

                            this.AccountInformations = response.data.Data;
                            this.TableFilterModel.PageIndex = response.data.PageIndex;
                            this.TableFilterModel.TotalRows = response.data.TotalRows;
                        }



                    });
            },
            OpenSOA: function (item) {
               
                var url = "~/../Soa?cutOffDate=" + item.CutOffDateFormatted + "&paNo=" + item.PurchaseAgreementNumber + "&projectCode=" + item.ProjectCode + "&status=" + item.Status;
                window.open(url, "_blank");
            },
            PaySOA: function (item) {
                var url = "~/../PaymentOption?cutOffDate=" + item.CutOffDateFormatted + "&paNo=" + item.PurchaseAgreementNumber + "&projectCode=" + item.ProjectCode + "&status=" + item.Status + "&IsAdvancePayment=false";
                window.open(url, "_blank");

                //var param = {
                //    PurchaseAgreementNumber: item.PurchaseAgreementNumber,
                //    ProjectCode: item.ProjectCode,
                //    MerchantId: item.MerchantId,
                //    Amount: item.AmountToPay,
                //    OrderRef: item.OrderRef,
                //    CurrCode: item.CurrCode,
                //    MPSMode: item.MPSMode,
                //    PayType: item.PayType,
                //    Language: item.Language,
                //    PayMethod: item.PayMethod,
                //    SecureHash: item.SecureHash,
                //    SOADueDate: item.DueDate
                //};

                //axios.post('../../api/Transaction/SOAPayment', param)
                //    .then(response => {
                //        if (response.data.IsSuccessful) {
                //            $('#loading-wrapper').fadeIn();

                //            var data = response.data;
                //            $('#merchantId').val(data.MerchantId);
                //            $('#amount').val(data.Amount);
                //            $('#orderRef').val(data.OrderRef);
                //            $('#currCode').val(data.CurrCode);
                //            $('#mpsMode').val(data.MPSMode);
                //            $('#payType').val(data.PayType);
                //            $('#lang').val(data.Language);
                //            $('#payMethod').val(data.PayMethod);
                //            $('#secureHash').val(data.SecureHash);

                //            $('#successUrl').val(item.SuccessURL);
                //            $('#failUrl').val(item.FailURL);
                //            $('#cancelUrl').val(item.CancelURL);
                //            this.$refs.form.submit();
                //        } else {
                //            appNotifier.Show('error', 'Payment Failed', response.data.Messages);
                //        }
                //    });



            },
            AdvancePayment: function (item) {
                var url = "~/../PaymentOption?cutOffDate=" + item.CutOffDateFormatted + "&paNo=" + item.PurchaseAgreementNumber + "&projectCode=" + item.ProjectCode + "&status=Unpaid&IsAdvancePayment=true";
                window.open(url, "_blank");

            },
            TablePageClick: function (val) {
                this.TableFilterModel.PageIndex = val;
                this.GetInfo();
            },
            TableNextPage: function (val) {
                this.TableFilterModel.PageIndex = this.TableFilterModel.PageIndex + (val ? 1 : -1);
                this.GetInfo();
            },
            ViewMap: function (data) {
                //loadWidget();
                //$('#mapImage').imgViewer2();

                //this.GetImage(data);
                this.PhaseSectorLegendPath = '../../FileStash/Highlights/' + data.ProjectCode + '/' + data.PhaseCode + '_' + data.SectorDescription + '.jpg';
                $('#view_map').modal('show');

            },
            GetImage: function (data) {
                if (app.notNullOrUndefined(data.ProjectCode) && app.notNullOrUndefined(data.SectorIdKey)) {

                    axios.get(this.APIURLMap + 'api/MapMapping/GetSectorMapByProject?projectCode=' + data.ProjectCode + '&sector=' + data.SectorIdKey)
                        .then(response => {
                            this.PhaseSectorLegendPath = '../../FileStash/Highlights/' + data.ProjectCode + '/' + data.PhaseCode + '_' + data.SectorDescription + '.jpg';

                            if (app.notNullOrUndefined(response.data)) {
                                this.ImagePath = this.APIURLMap + 'FileStash/SectorMap/' + response.data.ImageName;

                                var lot = Enumerable.From(response.data.SectorMapMappings).Where(function (x) {
                                    return x.LotId.toUpperCase() == app.getIdKey(data.LotIdKey).Id.toUpperCase() && x.LotKey == app.getIdKey(data.LotIdKey).Key;
                                }).ToArray();

                                if (lot.length > 0) {
                                    var notes = [];
                                    notes.push({
                                        x: lot[0].PositionX,
                                        y: lot[0].PositionY
                                    });

                                    if (notes.length > 0) {
                                        this.MapCoordinates(notes);
                                    }
                                }

                            } else {
                                this.ImagePath = this.APIURLMap + 'Content/Images/DefaultNoImage.jpg';
                            }

                           
                        });
                } else {
                    this.ImagePath = this.APIURLMap + 'Content/Images/DefaultNoImage.jpg';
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
            }
        },
        mounted: function () {
            this.GetCustomerInfo(userUN);
            //this.GetInfo();
        },
        watch: {
            'TableFilterModel.SearchTerm': function () {
                this.TableFilterModel.PageIndex = 0;
                this.debouncedGetList();
            },
            'TableFilterModel.NumberOfRows': function (val) {
                this.TableFilterModel.NumberOfRows = val;
                this.TableFilterModel.TotalRows = 0;

                this.GetInfo();
            }
        },
        created: function () {

            this.debouncedGetList = _.debounce(this.GetInfo, 500);

        }
    });

    function loadWidget() {

        $.widget("wgm.imgNotes2", $.wgm.imgViewer2, {
            options: {
                /*
                 *	Default action for addNote callback
                */
                addNote: function (data) {
                    var map = this.map,
                        loc = this.relposToLatLng(data.x, data.y);
                    map.setMaxZoom(-1);

                    var marker = L.marker(loc).addTo(map);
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


})
