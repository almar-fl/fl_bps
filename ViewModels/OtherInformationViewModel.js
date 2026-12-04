

$(function () {

    var model = new Vue({
        el: '#otherInfoModel',
        data: {
            APIURLMap: mapAPI,
            APIURL: pscAPI,
            PersonalInfo: {
                Id: 0,
                FirstName: '',
                MiddleName: '',
                LastName: '',
                EmailAddress: '',
                MobileNo: ''
            },
            AccountInfo: {
                PANo: '',
                Lot: '',
                Site: ''
            },
            InterredInfo: {
                PANo: '',
                Lot: '',
                Site: ''
            },
            Payments: [],
            Bills: [],
            HasCO: false,
            HasBAF: false,
            HasPA: false,
            ContractIdKey: '',
            IntermentDetails: [],
            SecondIntermentDetails: [],
            SelectedIntermentDetails: [],
            DeceasedInfo: {
                DateOfBirth: '',
                DateOfDeath: '',
                DateOfInterment: '',
                IntermentBodyType: '',
                IntermentRemarks: '',
                IsSeniorCitizen: false,
                NameOfDeceased: '',

            },
        },
        methods: {
            SamplePost: function () {
                axios.post(url, param)
                    .then(response => {
                        model.AccountInformations = response.data;
                    });
            },
            SampleGet: function () {
                axios.get(url)
                    .then(response => {

                    });
            },
            GetAccountInfo: function () {
                //axios.get('../../api/Transaction/GetOtherInfo?id=' + uid + '&paNo=' + pa + '&projectCode=' + pc)
                axios.get('../../api/Transaction/GetOtherInfo?paNo=' + pa + '&projectCode=' + pc)

                    .then(response => {
                        if (app.notNullOrUndefined(response.data)) {
                            var data = response.data;
                            var personalInfo = this.PersonalInfo;
                            var accountInfo = this.AccountInfo;

                            personalInfo.FirstName = data.FirstName;
                            personalInfo.MiddleName = data.MiddleName;
                            personalInfo.LastName = data.LastName;
                            personalInfo.EmailAddress = data.EmailAddress;
                            personalInfo.MobileNo = data.MobileNo;

                            accountInfo.PANo = data.PANo;
                            accountInfo.Site = data.Site;
                            accountInfo.Lot = data.Lot;

                            if (app.notNullOrUndefined(data.Bills) && data.Bills.length > 0) {
                                this.Bills = data.Bills;
                            }

                            this.HasCO = data.HasCO;
                            this.HasBAF = data.HasBAF;
                            this.HasPA = data.HasPA;
                            this.GetIntermentInfo();
                        }
                    });
            },
            GetIntermentInfo: function () {
                axios.get(this.APIURL + '/api/Reference/GetContractByPaNoProject?paNumber=' + this.AccountInfo.PANo + '&projectCode=' + pc)
                    .then(response => {
                        if (app.notNullOrUndefined(response.data)) {
                            this.ContractIdKey = response.data.ComposedId.toUpperCase();
                            axios.get(this.APIURL + '/api/Reference/GetIntermentsByContractProj?ContractIdKey=' + this.ContractIdKey + '&ProjectCode=' + pc)
                                .then(response => {
                                    if (app.notNullOrUndefined(response.data)) {

                                        var IntermentDetails = response.data[0].IntermentDetails;
                                        var IntermentDetailsList = [];
                                        $.each(IntermentDetails, function (i, v) {

                                            //Set interment body type description
                                            var IntermentBodyType;
                                            if (v.IntermentBodyType == 'B') {
                                                IntermentBodyType = 'bone';
                                            }
                                            else if (v.IntermentBodyType == 'BB') {
                                                IntermentBodyType = 'bone interment with 1 bone rider';
                                            }
                                            else if (v.IntermentBodyType == 'BBB') {
                                                IntermentBodyType = 'bone interment with 2 bone riders';
                                            }
                                            else if (v.IntermentBodyType == 'F') {
                                                IntermentBodyType = 'full body';
                                            }
                                            else if (v.IntermentBodyType == 'FB') {
                                                IntermentBodyType = 'fullbody with 1 bone rider';
                                            }
                                            else if (v.IntermentBodyType == 'FBB') {
                                                IntermentBodyType = 'fullbody with 2 bone riders';
                                            }

                                            IntermentDetailsList.push({
                                                DateOfBirth: v.DateOfBirth,
                                                DateOfDeath: v.DateOfDeath,
                                                DateOfInterment: v.DateOfInterment,
                                                IntermentBodyType: IntermentBodyType.toUpperCase(),
                                                IntermentRemarks: v.IntermentRemarks,
                                                IsSeniorCitizen: v.IsSeniorCitizen,
                                                NameOfDeceased: v.NameOfDeceased,
                                                Index: i,
                                            });
                                        });

                                        this.IntermentDetails = IntermentDetailsList;


                                        //Second Interment
                                        if (response.data.length > 1) {
                                            var SecondIntermentDetails = response.data[1].IntermentDetails;
                                            $.each(SecondIntermentDetails, function (i, v) {

                                                //Set interment body type description
                                                var IntermentBodyType;
                                                if (v.IntermentBodyType == 'B') {
                                                    IntermentBodyType = 'bone';
                                                }
                                                else if (v.IntermentBodyType == 'BB') {
                                                    IntermentBodyType = 'bone interment with 1 bone rider';
                                                }
                                                else if (v.IntermentBodyType == 'BBB') {
                                                    IntermentBodyType = 'bone interment with 2 bone riders';
                                                }
                                                else if (v.IntermentBodyType == 'F') {
                                                    IntermentBodyType = 'full body';
                                                }
                                                else if (v.IntermentBodyType == 'FB') {
                                                    IntermentBodyType = 'fullbody with 1 bone rider';
                                                }
                                                else if (v.IntermentBodyType == 'FBB') {
                                                    IntermentBodyType = 'fullbody with 2 bone riders';
                                                }

                                                SecondIntermentDetails.push({
                                                    DateOfBirth: v.DateOfBirth,
                                                    DateOfDeath: v.DateOfDeath,
                                                    DateOfInterment: v.DateOfInterment,
                                                    IntermentBodyType: IntermentBodyType.toUpperCase(),
                                                    IntermentRemarks: v.IntermentRemarks,
                                                    IsSeniorCitizen: v.IsSeniorCitizen,
                                                    NameOfDeceased: v.NameOfDeceased,
                                                    Index: i,
                                                });
                                            });

                                            this.SecondIntermentDetails = SecondIntermentDetails;
                                        }
                                    }
                                });
                        }
                    });
            },
            ViewInterment: function (intermentIndex) {
                this.SelectedIntermentDetails = this.IntermentDetails[intermentIndex];
            },
            OpenSOA: function (item) {
                var url = "~/../SOA?cutOffDate=" + item.DueDate + "&paNo=" + this.AccountInfo.PANo + "&projectCode=" + pc;
                window.open(url, "_blank");
            },
            GetLastPayments: function () {
                //axios.get('../../api/Transaction/GetLastPaymentsPosted?id=' + uid + '&paNo=' + this.AccountInfo.PANo + '&projectCode=' + pc)
                //    .then(response => {
                //        this.Payments = [];

                //        if (app.notNullOrUndefined(response.data) && response.data.length > 0) {
                //            this.Payments = response.data;
                //        }

                //    });

                axios.get('../../api/Transaction/GetLastPaymentsPosted?paNo=' + this.AccountInfo.PANo + '&projectCode=' + pc)
                    .then(response => {
                        this.Payments = [];

                        if (app.notNullOrUndefined(response.data) && response.data.Payments.length > 0) {
                            this.Payments = response.data.Payments;
                        }

                    });
            },
            OpenDocument: function (type) {
                this.CheckIfFileExists(this.AccountInfo.PANo, type);
            },
            RequestForm: function (type) {
                axios.get('../../api/Transaction/RequestForm?paNo=' + pa + '&type=' + type + '&projectCode=' + pc + '&userRole=')
                    .then(response => {
                        if (app.notNullOrUndefined(response.data)) {
                            appNotifier.Show('success', 'Request Form', response.data.Messages);
                            this.GetAccountInfo();
                        } else {
                            appNotifier.Show('error', 'Request Form', response.data.Messages);
                        }
                    });
            },
            CheckIfFileExists: function (pa, type) {
                axios.get('../../api/Transaction/CheckIfFileExist?type=' + type + '&pa=' + pa)
                    .then(response => {
                        if (app.notNullOrUndefined(response.data)) {
                            var url = "~/../OpenDocument?pa=" + pa + "&type=" + type + '&pc=' + pc;
                            window.open(url, "_blank");
                        } else {
                            appNotifier.Show('error', 'File Not Existing', ['File does not exist. Please contact our support to check your file.']);
                        }

                    });
            }
        },
        mounted: function () {
            this.GetAccountInfo();
        }
    });

})