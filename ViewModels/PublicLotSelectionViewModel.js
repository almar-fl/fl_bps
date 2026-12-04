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
            tempBlockList: [],
        },
        methods: {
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
                                        };
                                    });
                                    mapModel.TotalBooked = Enumerable.From(response.data).Count(function (x) {
                                        if (app.notNullOrUndefined(x.StatusName)) {
                                            return x.StatusName.toUpperCase() == 'BOOKED';
                                        };
                                    });
                                } else {
                                    mapModel.TotalAvailable = 0;
                                    mapModel.TotalBooked = 0;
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

                                this.Breadcrumb.SiteSelectionURL = '/PublicSiteDevMap/ProjectSelection?loc=' + response.data.ProjectLocation;
                                this.Breadcrumb.SiteParkURL = '/PublicSiteDevMap/SiteParks?pc=' + response.data.ProjectCode;
                                this.Breadcrumb.SelectedSiteURL = app.notNullOrUndefined(lo) && app.stringNotNullorEmpty(lo) ? '/PublicSiteDevMap/SiteDev?pc=' + pc + '&lo=' + lo : '/PublicSiteDevMap/SiteDev?pc=' + pc;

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
                //$('#customerConfirmation').modal('show');
                //$('#loading-wrapper').fadeOut();
                var path = window.location.href;
                //var lotBookingId = $('#lotBookingId').val();
                var param = {
                    //Path: path.substring(39),
                    Path: path.substring(51),
                };
                axios.post('../../api/Transaction/WebsiteLotBookingAddCookie', param)
                    .then(response => {
                        if (!response.data.IsSuccessful) {
                            $('#loading-wrapper').fadeOut();
                            return false;
                        } else {
                            $('#loading-wrapper').fadeOut();
                            //$('#customerConfirmation').modal({
                            //    backdrop: 'static',
                            //    keyboard: false
                            //});
                            $('#customerConfirmation').modal('show');
                        }
                    });
            },
            OpenMapHighlight: function () {

                $('#mapLegendModal').modal('show');
            }

        },
        mounted: function () {
            if (window.location.href.indexOf('') == -1) {
                window.location.replace(window.location.href);
            }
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
        $.widget("wgm.imgNotes2", $.wgm.imgViewer2, {
            options: {
                /*
                 *	Default action for addNote callback
                */
                addNote: function (data) {
                    var map = this.map,
                        loc = this.relposToLatLng(data.x, data.y);
                    map.setMaxZoom(1);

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
                } else {
                    mapModel.TotalAvailable = 0;
                    mapModel.TotalBooked = 0;
                }

                $.each(mapList, function (i, v) {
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

                this.import(notes);
            }
        });
    });
})