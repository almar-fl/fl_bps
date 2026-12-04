



$(function () {
    var model = new Vue({
        el: '#lotBookingModel',
        data: {
            //APIURL: 'http://localhost:51470/',
            APIURL: pscAPI,
            ProjectCode: undefined,
            Projects: [],
            LandOwnerId: undefined,
            LandOwners: [],
            ErrorModel: {
                ProjectCodeErrorMessage: '',
                LandOwnerErrorMessage: ''
            },
            ProjectLocations: [],
            LuzonCount: '',
            VisayasCount: '',
            MindanaoCount: '',
            ParkCount: '',
        },
        methods: {
            GetLandOwners: function () {
                var listItems = [];
                var projectCode = this.ProjectCode;

                if (app.notNullOrUndefined(projectCode)) {
                    this.ErrorModel.ProjectCodeErrorMessage = '';

                    axios.get(this.APIURL + 'api/Reference/CP_GetLandOwners?projectCode=' + projectCode)
                        .then(response => {
                            var projects = Enumerable.From(response.data)
                                .OrderBy(function (x) {
                                    return x.Description;
                                })
                                .ToArray();

                            var mapItem = $.map(projects, function (item) {
                                return result = {
                                    Text: item.Description,
                                    Value: item.Id + '_' + item.Key
                                };
                            });

                            if (mapItem.length > 0) {
                                //mapItem.unshift({ Text: 'Choose', Value: undefined });                             
                                listItems = mapItem;
                                this.LandOwnerId = listItems[0].Value;
                            } else {
                                listItems = [];
                                this.LandOwnerId = undefined;
                            }
                            this.LandOwners = listItems;
                        });
                } else {
                    this.LandOwners = [];
                    this.LandOwnerId = undefined;
                }
            },
            GetProjectsByLocation: function () {

                axios.get(this.APIURL + 'api/Reference/GetProjectsByLocation?location=' + loc)
                    .then(response => {
                        var listItems = [];

                        var projects = Enumerable.From(response.data.filter(item =>
                            !item.Code.toUpperCase().includes('MCF')))
                            .Where(function (x) {
                                return x.Location != '' || x.Location != null;
                            })
                            .OrderBy(function (x) {
                                return x.Code;
                            })
                            .ToArray();

                        $.each(projects, function (i, v) {
                            listItems.push({
                                ImagePath: '/FileStash/Sites/' + loc + '/' + v.Code + '.jpg',
                                SiteParksURL: '/LotBooking/SiteParks?pc=' + v.Code,
                                Description: v.Description,
                                DisplayDescription: v.TownOrCity + ', ' + v.Province
                            });
                        })

                        this.ProjectLocations = listItems;
                    });
            },

            GetLuzonCount: function () {
                axios.get(this.APIURL + 'api/Reference/GetProjectsByLocation?location=LUZON')
                    .then(response => {
                        this.LuzonCount = response.data.filter(item =>
                            !item.Code.toUpperCase().includes('MCF')).length;

                        if (loc == "LUZON") {
                            this.ParkCount = this.LuzonCount;
                        }
                    });
            },

            GetVisayasCount: function () {
                axios.get(this.APIURL + 'api/Reference/GetProjectsByLocation?location=VISAYAS')
                    .then(response => {
                        this.VisayasCount = response.data.filter(item =>
                            !item.Code.toUpperCase().includes('MCF')).length;

                        if (loc == "VISAYAS") {
                            this.ParkCount = this.VisayasCount;
                        }
                    });
            },

            GetMindanaoCount: function () {
                axios.get(this.APIURL + 'api/Reference/GetProjectsByLocation?location=MINDANAO')
                    .then(response => {
                        this.MindanaoCount = response.data.filter(item =>
                            !item.Code.toUpperCase().includes('MCF')).length;

                        if (loc == "MINDANAO") {
                            this.ParkCount = this.MindanaoCount;
                        }
                    });
            },

            SelectLocation: function (val) {
                if (app.stringNotNullorEmpty(val) && app.notNullOrUndefined(val)) {
                    window.location.href = "/LotBooking/ProjectSelection?loc=" + val;
                } else {
                    window.location.href = "/LotBooking";
                }
            }

        },
        mounted: function () {
            //$('#payOnlyWithCard').modal('show');
            $("#no").click(function () {
                location.href = '/Home';
            });
            this.GetLuzonCount();
            this.GetVisayasCount();
            this.GetMindanaoCount();

            if (app.stringNotNullorEmpty(loc)) {
                this.GetProjectsByLocation();
            }
        }
    });

})