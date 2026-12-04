$(function () {

    var model = new Vue({
        el: '#siteParksModel',
        data: {
            //APIURL: 'http://localhost:51470/',
            APIURL: pscAPI,
            Breadcrumb: {
                URL: '#',
                SelectedPark: '',
                SelectedData: ''
            },
            LandOwners: []
        },
        methods: {
            GetParkDetails: function () {
                if (app.notNullOrUndefined(pc) && app.stringNotNullorEmpty(pc)) {

                    axios.get('../../api/Transaction/GetSiteParkDetail?projectCode=' + pc)
                        .then(response => {
                            var record = response.data;
                            console.log(record);

                            if (app.notNullOrUndefined(record)) {
                                this.Breadcrumb.URL = '/LotBooking/ProjectSelection?loc=' + record.ProjectLocation;
                                this.Breadcrumb.SelectedPark = record.ProjectLocation;
                                this.Breadcrumb.SelectedData = record.ProjectDescription;

                                var landOwners = Enumerable.From(record.SiteParks).OrderBy(function (x) {
                                    return x.Code;
                                }).ToArray();

                                var listItems = [];

                                $.each(landOwners, function (i, v) {
                                    var hasMultipleParks = app.notNullOrUndefined(v.LandOwnerIdKey) && app.stringNotNullorEmpty(v.LandOwnerIdKey);

                                    listItems.push({
                                        ImagePath: '/FileStash/Sites/' + record.ProjectLocation + '/' + pc + '.jpg',
                                        SiteDevURL: hasMultipleParks ? '/LotBooking/SiteDev?pc=' + pc + '&lo=' + v.LandOwnerIdKey : '/LotBooking/SiteDev?pc=' + pc,
                                        //Description: hasMultipleParks ? record.ProjectDescription + ' - ' + v.Description : record.ProjectDescription
                                        Description: record.ProjectDescription + ' - ' + v.Description,
                                        ProjectLocation: record.ProjectLocation,

                                    });
                                });

                                this.LandOwners = listItems;
                            } else {
                                this.LandOwners = [];
                            }
                        });
                } else {
                    this.LandOwners = [];
                }
            }
        },
        mounted: function () {
            this.GetParkDetails();
        }
    });

})