$(function () {
    var formData = new FormData();
    var fileReader = new FileReader();
    var model = new Vue({
        el: '#intermentViewAppointment',
        data: {
            APIURL: pscAPI,
            Appointments: {
                ContractId: '',
                ContractKey: '',
                PANo: '',
                Lot: '',
                Project: '',
                ProjectDescription: '',
                TimeOfInterment: '',
                NameOfDeceased: '',
                Balance: 0,
                BalanceFormatted: '',
                PaymentStatus: '',
                Note: '',
                Age: 0,
                MarbleCharacter: '',
                MarbleMessage: '',
                AuthorizedPerson: '',
                MarbleEpitaph: '',
                MarbleDate: '',
                EpitaphImageURL: '../Content/Images/epitaph-icon-transparent.png',
                FuneralHomeName: '',
                FuneralHomeAddress: '',
                FuneralContactNo: '',
                EpitaphText: '',
                IsPartialPayment: false,
                PartialPayment: 0,
                SelectedBodyType: '',
                MainIntermentBodyType: '',
                Rider: '',
                TimeOfAppointment: '',
                EndTimeOfAppointment: '',
                TypeOfDay: '',
            },
            AppointmentDetails: {
                NameOfDeceased: '',
                DateOfBirth: '',
                DateOfDeath: '',
                DateOfInterment: '',
                IntermentBodyType: '',
                IsSeniorCitizen: false,
                SeniorCitizenIdNumber: '',
                Address: '',
                RelationToLotOwner: '',
                Representative: '',
                RepMobileNumber: '',
                MarbleDate: '',
                Age: '',
            },
            HasSecondDeceased: false,
            IntermentAppointmentDetails2: {
                NameOfDeceased: '',
                DateOfBirth: '',
                DateOfDeath: '',
                DateOfInterment: '',
                IntermentBodyType: '',
                IsSeniorCitizen: false,
                SeniorCitizenIdNumber: '',
                Address: '',
                RelationToLotOwner: '',
                Representative: '',
                RepMobileNumber: '',
                MarbleDate: '',
                Age: '',
            },
            HasThirdDeceased: false,
            IntermentAppointmentDetails3: {
                NameOfDeceased: '',
                DateOfBirth: '',
                DateOfDeath: '',
                DateOfInterment: '',
                IntermentBodyType: '',
                IsSeniorCitizen: false,
                SeniorCitizenIdNumber: '',
                Address: '',
                RelationToLotOwner: '',
                Representative: '',
                RepMobileNumber: '',
                MarbleDate: '',
                Age: '',
            },
            //Casket Measurement Form
            CasketMeasurementForm: {
                PurchaseAgreementNumber: '',
                FirstName: '',
                MiddleName: '',
                LastName: '',
                ServicingFuneralHomes: '',
                Address: '',
                ContactNumber: '',
                IONumber: '',
                FamilyMember: '',
            },
            //Interment Order Form
            IntermentOrderForm: {
                PurchaseAgreementNumber: 'SLE-PA0000001 1',
                IONumber: 'ITR - 20251234',
                OwnerFirstName: 'JAKE',
                OwnerMiddleName: 'RATBU',
                OwnerLastName: 'BIG',
                RepresentativeFirstName: 'MONKEY',
                RepresentativeMiddleName: 'D.',
                RepresentativeLastName: 'LUFFY',
                RepAddress: 'DASMARIÑAS CITY',
                RepMobileNumber: '09669365999',
                PaymentDetails: 'XXXXX',
                OrNo: 'YYYYY',
                OrDate: '03/19/2025',
                CoNo: '6666',
                PaNo: 'PA00000131 1',
                IntermentSchedule: 'AAAAA',
                IntermentDate: '03/20/2025',
                IntermentAvailableTime: '10 PM',
                Mortuary: 'BBBBB',
                PlaceOfViewing: 'CCCCC',
                VenueMassService: 'DDDDD',
                VenueMassServiceTime: '03/21/2025',
                DeceasedFirstname1: 'Portgas',
                DeceasedMiddleName1: 'D.',
                DeceasedLastName1: 'Ace',
                DeceasedDateOfBirth1: '02/18/1995',
                DeceasedDateOfDeath1: '11/18/2017',
                RemarksFullBody1: '/',
                RemarksBone1: '/',
                DeceasedFirstname2: 'Portgas',
                DeceasedMiddleName2: 'D.',
                DeceasedLastName2: 'Ace',
                DeceasedDateOfBirth2: '02/18/1995',
                DeceasedDateOfDeath2: '11/18/2017',
                RemarksFullBody2: '/',
                RemarksBone2: '/',
                DeceasedFirstname3: 'Portgas',
                DeceasedMiddleName3: 'D.',
                DeceasedLastName3: 'Ace',
                DeceasedDateOfBirth3: '02/18/1995',
                DeceasedDateOfDeath3: '11/18/2017',
                RemarksFullBody3: '/',
                RemarksBone3: '/',
                DeceasedFirstname4: 'Portgas',
                DeceasedMiddleName4: 'D.',
                DeceasedLastName4: 'Ace',
                DeceasedDateOfBirth4: '02/18/1995',
                DeceasedDateOfDeath4: '11/18/2017',
                RemarksFullBody4: '/',
                RemarksBone4: '/',
                DeceasedFirstname5: 'Portgas',
                DeceasedMiddleName5: 'D.',
                DeceasedLastName5: 'Ace',
                DeceasedDateOfBirth5: '02/18/1995',
                DeceasedDateOfDeath5: '11/18/2017',
                RemarksFullBody5: '/',
                RemarksBone5: '/',
                DeceasedFirstname6: 'Portgas',
                DeceasedMiddleName6: 'D.',
                DeceasedLastName6: 'Ace',
                DeceasedDateOfBirth6: '02/18/1995',
                DeceasedDateOfDeath6: '11/18/2017',
                RemarksFullBody6: '/',
                RemarksBone6: '/',
                FirstIntermentUnderground: '/',
                SecondIntermentUnderground: '/',
                AboveGround: '/',
                WithSetsOfBones: '/',
                NumberSetsOfBones: '69',
                LotDescription: 'LAV/A009/003 PRM',
                Standard: '/',
                Oversized: '/',
                SpecialOversized: '/',
                SpecialOversizedMeasure: '69x69',
                OwnerAddress: 'DASMA',
                OwnerTelephoneNumber: '69696969696',
                AuthorizationOfRelative: 'Mother',
                RelativeFirstName: 'Charlotte',
                RelativeMiddleName: 'L.',
                RelativeLastName: 'Linlin',
            },
            // Payment Assessment Form
            PaymentAssessmentForm: {
                OwnerFirstName: 'DRAGON',
                OwnerMiddleName: 'D.',
                OwnerLastName: 'MONKEY',
                RepresentativeFirstName: 'LUFFY',
                RepresentativeMiddleName: 'D.',
                RepresentativeLastName: 'MONKEY',
                CoNo: '6969696',
                PANo: 'PA-0000069 1',                
                LotDescription: 'BEG/D082/002 SPR',
                IntermentDate: '01/30/1998',
                IntermentTime: '10 AM',
                OutstandingBalanceOrDate: '01/30/1998',
                OutstandingBalanceOrNumber: '6969696',
                OutstandingBalanceOrAmount: '69,000.00',
                PenaltiesInterestOrDate: '01/31/1998',
                PenaltiesInterestOrNumber: '6969696',
                PenaltiesInterestOrAmount: '69,000.00',
            },
            // Vault Specification Form
            VaultSpecificationForm: {
                IOReference: '666',
                OrNo: '6969',
                IntermentDate: '01/30/1998',
                Date: '03/25/2025',                
            },
            IntermentAppointments: [],
            SelectedIntermentAppointmentDetails: [],
            SelectedIntermentAppointmentFees: [],
            DefaultIntermentAppointmentFees: [],
            FinalIntermentAppointmentFees: [],
            SelectedIntermentAppointmentRequirements: [],
            SelectedAppointmentId: '',
            SelectedAppointmenDetailstId: '',
            RequirementId: '',
            RequirementCode: '',
            RequirementName: '',
            IsFileUploaded: false,
            IntermentFees: [],
            IntermentRequirements: [],
            SelectedIntermentRequirement: [],
            RequirementExtension: '',
            Statuses: [],
            RequirementStatuses: [],
            Contracts: [],
            ContractList: [],
            Epitaphs: [{ Text: 'In loving Memory', Value: 'IN_LOVING_MEMORY' }, { Text: 'Forever in our Hearts', Value: 'FOREVER_IN_OUR_HEARTS' }],
            MarbleCharacters: [{ Text: 'Cross', Value: 'cross' }, { Text: 'Bible', Value: 'bible' }, { Text: 'Flower', Value: 'flower' }],
            TableFilterModel: {
                SearchTerm: undefined,
                NumberOfRows: 10,
                PageIndex: 0,
                TotalRows: 0,
                StatusCode: 'INTERMENT_STATUS_PENDING',
            },
            TotalFees: 0,
            FinalTotalFees: 0,
            signatureCanvas: null,
            signaturePad: null,
            SelectedDeceased: [],
            VatRate: 0.12, // Assuming a VAT rate of 12%
            ScPwdDiscountRate: 0.20 // Assuming a 20% discount for SC/PWD
        },
        methods: {
            GetAppointments: function () {
                axios.post('../../api/Transaction/GetIntermentAppointmentListTable', this.TableFilterModel)
                    .then(response => {
                        this.IntermentAppointments = response.data.Data.sort(function (a, b) {
                            // Compare dates
                            if (a.DateOfAppointment < b.DateOfAppointment) return -1;
                            if (a.DateOfAppointment > b.DateOfAppointment) return 1;

                            // If dates are equal, compare times
                            return a.TimeOfAppointment.localeCompare(b.TimeOfAppointment);
                        });

                        this.TableFilterModel.PageIndex = response.data.PageIndex;
                        this.TableFilterModel.TotalRows = response.data.TotalRows;
                    });
            },
            TablePageClick: function (val) {
                this.TableFilterModel.PageIndex = val;
                this.GetAppointments();
            },
            TableNextPage: function (val) {
                this.TableFilterModel.PageIndex = this.TableFilterModel.PageIndex + (val ? 1 : -1);
                this.GetAppointments();
            },
            GetAppointmentDetails: function (id) {
                axios.get('../../api/Transaction/GetIntermentAppointmentDetailsByAppointmentId?id=' + id)
                    .then(response => {
                        if (app.notNullOrUndefined(response.data)) {
                            this.SelectedIntermentAppointmentDetails = response.data.intermentAppointmentDetails;

                            //Check if has senior pwd discount
                            var HasSeniorPwdDiscount = false;
                            $.each(response.data.intermentAppointmentDetails, function (i, v) {
                                if (v.IsSeniorCitizen) {
                                    HasSeniorPwdDiscount = true;
                                }
                            });
                            this.HasSeniorPwdDiscount = HasSeniorPwdDiscount;

                            // #region Initial Interment Fees Reqion
                            var initialIntermentFee = 0;

                            //Initial Interment Fees
                            this.SelectedIntermentAppointmentFees = response.data.intermentFees;
                            const fees = response.data.intermentFees;

                            //Net After Deduction 
                            var deductionNet = fees[3].Amount - fees[4].Amount;
                            this.SelectedIntermentAppointmentFees.push({ Id: "", Key: "", NameOfFee: "Net After Deduction", Amount: deductionNet, DisplayOrder: 6, IsAvailed: true, IsDisabled: true, TypeOfFees: "INITIAL" });

                            //Net after Discretionary Discount 
                            var discretionaryDiscountNet = deductionNet - fees[5].Amount;
                            this.SelectedIntermentAppointmentFees.push({ Id: "", Key: "", NameOfFee: "Net After Discretionary Discount", Amount: discretionaryDiscountNet, DisplayOrder: 8, IsAvailed: true, IsDisabled: true, TypeOfFees: "INITIAL" });

                            initialIntermentFee = discretionaryDiscountNet;

                            //If has senior/pwd discount
                            if (HasSeniorPwdDiscount) {
                                initialIntermentFee = 0;
                                //Calculate Vat
                                var vatAmount = discretionaryDiscountNet * this.VatRate;
                                this.SelectedIntermentAppointmentFees.push({ Id: "", Key: "", NameOfFee: "Less: VAT", Amount: vatAmount, DisplayOrder: 9, IsAvailed: true, IsDisabled: false, TypeOfFees: "INITIAL" });

                                //Net Of Vat
                                var vatNet = discretionaryDiscountNet - vatAmount;
                                this.SelectedIntermentAppointmentFees.push({ Id: "", Key: "", NameOfFee: "Interment fee, net of VAT", Amount: vatNet, DisplayOrder: 10, IsAvailed: true, IsDisabled: true, TypeOfFees: "INITIAL" });

                                //Calculate SC/PWD Discount
                                var scPwdDiscountAmount = vatNet * this.ScPwdDiscountRate;
                                this.SelectedIntermentAppointmentFees.push({ Id: "", Key: "", NameOfFee: "Less: SC/PWD discount", Amount: scPwdDiscountAmount, DisplayOrder: 11, IsAvailed: true, IsDisabled: false, TypeOfFees: "INITIAL" });

                                //Calculate Net Of Interment
                                var intermentFeeNet = vatNet - scPwdDiscountAmount;
                                this.SelectedIntermentAppointmentFees.push({ Id: "", Key: "", NameOfFee: "Net Interment Fee", Amount: intermentFeeNet, DisplayOrder: 12, IsAvailed: true, IsDisabled: false, TypeOfFees: "INITIAL" });

                                initialIntermentFee = intermentFeeNet;
                            }

                            //Initial Total Fees
                            this.TotalFees =
                                initialIntermentFee + fees[0].Amount + fees[1].Amount + fees[2].Amount;
                            this.SelectedIntermentAppointmentFees.sort((a, b) => a.DisplayOrder - b.DisplayOrder);

                            // #endregion

                            // #region Final Interment Fees Reqion
                            var finalIntermentFee = 0;

                            //Final Interment Fees
                            this.DefaultIntermentAppointmentFees = response.data.finalIntermentFees;
                            this.FinalIntermentAppointmentFees = response.data.finalIntermentFees;
                            const finalFees = response.data.finalIntermentFees;

                            //Net After Deduction 
                            var finalDeductionNet = finalFees[3].Amount - finalFees[4].Amount;
                            this.FinalIntermentAppointmentFees.push({ Id: "", Key: "", NameOfFee: "Net After Deduction", Amount: finalDeductionNet, DisplayOrder: 6, IsAvailed: true, IsDisabled: true, TypeOfFees: "EXCLUDED" });

                            //Net after Discretionary Discount 
                            var finaldiscretionaryDiscountNet = finalDeductionNet - finalFees[5].Amount;
                            this.FinalIntermentAppointmentFees.push({ Id: "", Key: "", NameOfFee: "Net After Discretionary Discount", Amount: finaldiscretionaryDiscountNet, DisplayOrder: 8, IsAvailed: true, IsDisabled: true, TypeOfFees: "EXCLUDED" });

                            finalIntermentFee = finaldiscretionaryDiscountNet;

                            //If has senior/pwd discount
                            if (HasSeniorPwdDiscount) {
                                finalIntermentFee = 0;

                                //Calculate Vat
                                var finalVatAmount = finaldiscretionaryDiscountNet * this.VatRate;
                                this.FinalIntermentAppointmentFees.push({ Id: "", Key: "", NameOfFee: "Less: VAT", Amount: finalVatAmount, DisplayOrder: 9, IsAvailed: true, IsDisabled: false, TypeOfFees: "EXCLUDED" });

                                //Net Of Vat
                                var finalVatNet = finaldiscretionaryDiscountNet - finalVatAmount;
                                this.FinalIntermentAppointmentFees.push({ Id: "", Key: "", NameOfFee: "Interment fee, net of VAT", Amount: finalVatNet, DisplayOrder: 10, IsAvailed: true, IsDisabled: true, TypeOfFees: "EXCLUDED" });

                                //Calculate SC/PWD Discount
                                var finalScPwdDiscountAmount = finalVatNet * this.ScPwdDiscountRate;
                                this.FinalIntermentAppointmentFees.push({ Id: "", Key: "", NameOfFee: "Less: SC/PWD discount", Amount: finalScPwdDiscountAmount, DisplayOrder: 11, IsAvailed: true, IsDisabled: false, TypeOfFees: "EXCLUDED" });

                                //Calculate Net Of Interment
                                var finalIntermentFeeNet = finalVatNet - finalScPwdDiscountAmount;
                                this.FinalIntermentAppointmentFees.push({ Id: "", Key: "", NameOfFee: "Net Interment Fee", Amount: finalIntermentFeeNet, DisplayOrder: 12, IsAvailed: true, IsDisabled: false, TypeOfFees: "EXCLUDED" });

                                finalIntermentFee = finalIntermentFeeNet;
                            }

                            //Compute Custom and additional fees
                            const customAdditionalFees = this.FinalIntermentAppointmentFees
                                .filter(item => item.TypeOfFees !== "INITIAL" && item.TypeOfFees !== "EXCLUDED")
                                .reduce((sum, item) => sum + item.Amount, 0);

                            //Final Total Fees
                            this.FinalTotalFees =
                                finalIntermentFee + finalFees[0].Amount + finalFees[1].Amount + finalFees[2].Amount + parseFloat(customAdditionalFees);
                            this.FinalIntermentAppointmentFees.sort((a, b) => a.DisplayOrder - b.DisplayOrder);

                            // #endregion


                            this.SelectedIntermentAppointmentRequirements = response.data.intermentRequirements;
                        }
                    });
            },
            GetStatuses: function () {
                var code = 'INTERMENT_STATUS';
                axios.get('../../api/Transaction/GetReferenceByReferenceType?referenceTypeCode=' + code)
                    .then(response => {
                        if (app.notNullOrUndefined(response.data)) {
                            this.Statuses = response.data;
                        }
                    });
            },
            GetIntermentRequirementById: function (id) {
                axios.get('../../api/Transaction/GetIntermentRequirementById?id=' + id)
                    .then(response => {
                        if (app.notNullOrUndefined(response.data)) {
                            this.SelectedIntermentRequirement = response.data;
                            this.RequirementExtension = this.SelectedIntermentRequirement.FilePath.substr(this.SelectedIntermentRequirement.FilePath.length - 3);
                        }
                    });
            },
            SetRequirement: function (item, appointmentid, appointmentDetailsId, id, code, name) {
                $('#intermentRequirementsModal').modal('hide')
                this.GetIntermentRequirementById(id);
                this.SelectedAppointmentId = appointmentid;
                this.SelectedAppointmentDetailsId = appointmentDetailsId;
                this.RequirementId = id;
                this.RequirementCode = code;
                this.RequirementName = name;
                this.RequirementName = name;
                this.SelectedDeceased = item;

                this.ClearSignature();

                this.SetDropzone();
                $("#my-dropzone").dropzone();
            },
            CloseRequirementModal: function () {
                $('#uploadRequirementsModal').modal('show')
                $('#intermentRequirementsModal').modal('hide')
            },
            CloseUploadRequirementModal: function () {
                $('#uploadRequirementsModal').modal('hide')
                $('#intermentRequirementsModal').modal('show')
            },
            SetDropzone: function () {
                Dropzone.autoDiscover = false;

                const myDropzoneElement = document.getElementById("my-dropzone");

                // If Dropzone is already initialized, destroy it
                if (Dropzone.instances.length > 0) {
                    Dropzone.instances.forEach((dz) => {
                        if (dz.element === myDropzoneElement) {
                            dz.destroy();
                        }
                    });
                }

                // Configure Dropzone
                Dropzone.options.myDropzone = {
                    paramName: "file", // The name that will be used to transfer the file
                    maxFiles: 1,
                    maxFilesize: 10, // MB
                    addRemoveLinks: true,
                    acceptedFiles: ".jpeg,.jpg,.png,.gif,.pdf", // Accepted file types
                    init: function () {
                        this.on("success", function (file, response) {
                            appNotifier.Show('success', 'Interment Requirements', 'File uploaded successfully.');
                            $('#SubmitReq').prop('disabled', false);
                        });
                        this.on("error", function (file, errorMessage) {
                            appNotifier.Show('error', 'Interment Requirements', errorMessage);
                        });
                        this.on("addedfile", function (file) {
                            if (this.files.length > 1) {
                                // Remove the newly added file
                                this.removeFile(file);
                                appNotifier.Show('error', 'Interment Requirements', 'You can only upload one file.');
                            }
                            else {
                                formData.delete('intermentRequirementFile');
                                formData.append('intermentRequirementFile', file);
                            }
                        });
                        this.on("removedfile", function (file) {
                            formData.delete('intermentRequirementFile');
                            if (this.files.length == 1) {
                                $('#SubmitReq').prop('disabled', false);
                            }
                            else {
                                $('#SubmitReq').prop('disabled', true);
                            }
                        });
                        //this.on("complete", function (file) {
                        //    // Optionally remove the file preview after upload
                        //    this.removeFile(file);
                        //});
                    },
                    // Validate file upload
                    accept: function (file, done) {
                        if (file.size > 10 * 1024 * 1024) { // 10 MB limit
                            appNotifier.Show('error', 'Interment Requirements', 'File is too large. Maximum size is 10MB.');
                        }
                        else {
                            this.IsFileUploaded = true;
                            done();
                        }
                    }
                };
            },
            UploadRequirement: function () {
                formData.delete('intermentRequirement');

                var param = {
                    Id: this.RequirementId,
                    IntermentAppointmentDetailsId: this.SelectedAppointmentDetailsId,
                    Requirements: this.RequirementCode,
                    RequirementsName: this.RequirementName,
                };

                formData.append('intermentRequirement', JSON.stringify(param));

                axios.post('../../api/Transaction/UploadIntermentRequirement', formData)
                    .then(response => {
                        if (app.notNullOrUndefined(response.data)) {
                            if (response.data.IsSuccessful) {
                                appNotifier.Show('success', 'Interment Requirements', this.RequirementName + ' is successfully submitted.');
                                this.GetAppointmentDetails(this.SelectedAppointmentId);
                                formData.delete('intermentRequirementFile');
                                $('#uploadRequirementsModal').modal('hide')
                                $('#intermentRequirementsModal').modal('show')

                                //Remove Dropzone files
                                Dropzone.autoDiscover = false;

                                const myDropzoneElement = document.getElementById("my-dropzone");

                                // If Dropzone is already initialized, destroy it
                                if (Dropzone.instances.length > 0) {
                                    Dropzone.instances.forEach((dz) => {
                                        if (dz.element === myDropzoneElement) {
                                            dz.destroy();
                                        }
                                    });
                                }

                                const myDropzone = new Dropzone("#my-dropzone", { url: "/API/transaction/UploadIntermentRequirement", autoProcessQueue: false, });
                                myDropzone.removeAllFiles(true);
                            }
                            else {
                                appNotifier.Show('error', 'Interment Requirements', response.data.Messages);
                            }
                        }
                    });
            },
            //GetRequirementStatuses: function () {
            //    var code = 'INTERMENT_REQUIREMENT_STATUS';
            //    axios.get('../../api/Transaction/GetReferenceyByReferenceType?referenceTypeCode=' + code)
            //        .then(response => {
            //            if (app.notNullOrUndefined(response.data)) {
            //                this.RequirementStatuses = response.data;
            //            }
            //        });
            //},
            //GetRequirements: function () {
            //    var code = 'INTERMENT_REQUIREMENT';
            //    axios.get('../../api/Transaction/GetReferenceyByReferenceType?referenceTypeCode=' + code)
            //        .then(response => {
            //            if (app.notNullOrUndefined(response.data)) {
            //                var requirementsList = [];
            //                $.each(response.data, function (i, v) {
            //                    requirementsList.push({
            //                        Requirements: v.Code,
            //                        RequirementsName: v.Name,
            //                        StatusCode: 'INTERMENT_REQUIREMENT_STATUS_PENDING',
            //                        Status: 'Pending',
            //                        FilePath: '',
            //                        Remarks: 'No file submitted.',
            //                        SubmissionDate: moment(new Date).format('LL'),
            //                    });
            //                });
            //                this.IntermentRequirements = requirementsList;
            //            }
            //        });
            //},

            // START GENERATE CASKET MEASUREMENT FORMS
            GenerateCasketMeasurementForm: async function () {
                if (this.signaturePad.isEmpty()) {
                    appNotifier.Show('error', 'Interment', 'Please provide a signature first.');
                    return;
                }

                const signatureData = this.signaturePad.toDataURL(); // Get signature as base64 data URL

                try {
                    const userResponse = await axios.get('../../api/Transaction/GetUserById?id=' + this.SelectedDeceased.IntermentAppointment.UserId);
                    const province = await this.GetProvince(userResponse.data.ProvinceIdKey);
                    const town = await this.GetTown(userResponse.data.TownCityIdKey);
                    const ownerAddress = `${province} ${town} ${userResponse.data.Street}`;

                    const param = {
                        PurchaseAgreementNumber: this.SelectedDeceased.IntermentAppointment.PANo,
                        FirstName: this.SelectedDeceased.IntermentAppointmentDetails.DeceasedFirstName,
                        MiddleName: this.SelectedDeceased.IntermentAppointmentDetails.DeceasedMiddleName,
                        LastName: this.SelectedDeceased.IntermentAppointmentDetails.DeceasedLastName,
                        ServicingFuneralHomes: this.SelectedDeceased.IntermentAppointment.FuneralHomeName,
                        Address: ownerAddress,
                        ContactNumber: userResponse.data.MobileNumber,
                        IONumber: this.SelectedDeceased.IntermentAppointment.ReferenceNo,
                        FamilyMember: userResponse.data.FirstName + ' ' + userResponse.data.MiddleName + ' ' + userResponse.data.LastName,
                        Signature: signatureData,
                    };

                    const postResponse = await axios.post('../../api/Transaction/GenerateCasketMeasurementForm', param);
                    this.DownloadFile(postResponse.data.FileLink);
                    appNotifier.Show('success', 'Interment', postResponse.data.Messages);
                } catch (error) {
                    appNotifier.Show('error', 'Interment', 'An error occurred while generating the casket measurement form.');
                }
            },

            // START GENERATE PAYMENT ASSESSMENT FORM
            GeneratePaymentAssessmentForm: function () {
                if (this.signaturePad.isEmpty()) {
                    appNotifier.Show('error', 'Interment', 'Please provide a signature first.');
                    return;
                }
                else {
                    const signatureData = this.signaturePad.toDataURL(); // Get signature as base64 data URL

                    var param = {
                        OwnerFirstName: this.PaymentAssessmentForm.OwnerFirstName,
                        OwnerMiddleName: this.PaymentAssessmentForm.OwnerMiddleName,
                        OwnerLastName: this.PaymentAssessmentForm.OwnerLastName,
                        RepresentativeFirstName: this.PaymentAssessmentForm.RepresentativeFirstName,
                        RepresentativeMiddleName: this.PaymentAssessmentForm.RepresentativeMiddleName,
                        RepresentativeLastName: this.PaymentAssessmentForm.RepresentativeLastName,
                        CoNo: this.PaymentAssessmentForm.CoNo,
                        PANo: this.PaymentAssessmentForm.PANo,
                        LotDescription: this.PaymentAssessmentForm.LotDescription,
                        IntermentDate: this.PaymentAssessmentForm.IntermentDate,
                        IntermentTime: this.PaymentAssessmentForm.IntermentTime,
                        OutstandingBalanceOrDate: this.PaymentAssessmentForm.OutstandingBalanceOrDate,
                        OutstandingBalanceOrNumber: this.PaymentAssessmentForm.OutstandingBalanceOrNumber,
                        OutstandingBalanceOrAmount: this.PaymentAssessmentForm.OutstandingBalanceOrAmount,
                        PenaltiesInterestOrDate: this.PaymentAssessmentForm.PenaltiesInterestOrDate,
                        PenaltiesInterestOrNumber: this.PaymentAssessmentForm.PenaltiesInterestOrNumber,
                        PenaltiesInterestOrAmount: this.PaymentAssessmentForm.PenaltiesInterestOrAmount,
                        Signature: signatureData,              
                    };
                    axios.post('../../api/Transaction/GeneratePaymentAssessmentForm', param)
                        .then(response => {
                            if (response.data.IsSuccessful) {
                                alert(response.data.Messages);
                            }
                            else {
                                alert(response.data.Messages);
                            }
                        });
                }
            },

            // START GENERATE VAULT SPECIFICATION FORM
            GenerateVaultSpecificationForm: function () {
                if (this.signaturePad.isEmpty()) {
                    appNotifier.Show('error', 'Interment', 'Please provide a signature first.');
                    return;
                }
                else {
                    const signatureData = this.signaturePad.toDataURL(); // Get signature as base64 data URL

                    var param = {
                        IOReference: this.VaultSpecificationForm.IOReference,
                        OrNo: this.VaultSpecificationForm.OrNo,
                        IntermentDate: this.VaultSpecificationForm.IntermentDate,
                        Date: this.VaultSpecificationForm.Date,                      
                        Signature: signatureData,
                    };
                    axios.post('../../api/Transaction/GenerateVaultSpecificationForm', param)
                        .then(response => {
                            if (response.data.IsSuccessful) {
                                alert(response.data.Messages);
                            }
                            else {
                                alert(response.data.Messages);
                            }
                        });
                }
            },

            // START GENERATE INTERMENT FORMS
            GenerateIntermentOrderForm: function () {
                if (this.signaturePad.isEmpty()) {
                    appNotifier.Show('error', 'Interment', 'Please provide a signature first.');
                    return;
                }
                else {
                    const signatureData = this.signaturePad.toDataURL(); // Get signature as base64 data URL

                    var param = {
                        PurchaseAgreementNumber: this.IntermentOrderForm.PurchaseAgreementNumber,
                        IONumber: this.IntermentOrderForm.IONumber,
                        Signature: signatureData,
                        OwnerFirstName: this.IntermentOrderForm.OwnerFirstName,
                        OwnerMiddleName: this.IntermentOrderForm.OwnerMiddleName,
                        OwnerLastName: this.IntermentOrderForm.OwnerLastName,
                        RepresentativeFirstName: this.IntermentOrderForm.RepresentativeFirstName,
                        RepresentativeMiddleName: this.IntermentOrderForm.RepresentativeMiddleName,
                        RepresentativeLastName: this.IntermentOrderForm.RepresentativeLastName,
                        RepAddress: this.IntermentOrderForm.RepAddress,
                        RepMobileNumber: this.IntermentOrderForm.RepMobileNumber,
                        PaymentDetails: this.IntermentOrderForm.PaymentDetails,
                        OrNo: this.IntermentOrderForm.OrNo,
                        OrDate: this.IntermentOrderForm.OrDate,
                        CoNo: this.IntermentOrderForm.CoNo,
                        PaNo: this.IntermentOrderForm.PaNo,
                        IntermentSchedule: this.IntermentOrderForm.IntermentSchedule,
                        IntermentDate: this.IntermentOrderForm.IntermentDate,
                        IntermentAvailableTime: this.IntermentOrderForm.IntermentAvailableTime,
                        Mortuary: this.IntermentOrderForm.Mortuary,
                        PlaceOfViewing: this.IntermentOrderForm.PlaceOfViewing,
                        VenueMassService: this.IntermentOrderForm.VenueMassService,
                        VenueMassServiceTime: this.IntermentOrderForm.VenueMassServiceTime,
                        DeceasedFirstname1: this.IntermentOrderForm.DeceasedFirstname1,
                        DeceasedMiddleName1: this.IntermentOrderForm.DeceasedMiddleName1,
                        DeceasedLastName1: this.IntermentOrderForm.DeceasedLastName1,
                        DeceasedDateOfBirth1: this.IntermentOrderForm.DeceasedDateOfBirth1,
                        DeceasedDateOfDeath1: this.IntermentOrderForm.DeceasedDateOfDeath1,
                        RemarksFullBody1: this.IntermentOrderForm.RemarksFullBody1,
                        RemarksBone1: this.IntermentOrderForm.RemarksBone1,
                        DeceasedFirstname2: this.IntermentOrderForm.DeceasedFirstname2,
                        DeceasedMiddleName2: this.IntermentOrderForm.DeceasedMiddleName2,
                        DeceasedLastName2: this.IntermentOrderForm.DeceasedLastName2,
                        DeceasedDateOfBirth2: this.IntermentOrderForm.DeceasedDateOfBirth2,
                        DeceasedDateOfDeath2: this.IntermentOrderForm.DeceasedDateOfDeath2,
                        RemarksFullBody2: this.IntermentOrderForm.RemarksFullBody2,
                        RemarksBone2: this.IntermentOrderForm.RemarksBone2,
                        DeceasedFirstname3: this.IntermentOrderForm.DeceasedFirstname3,
                        DeceasedMiddleName3: this.IntermentOrderForm.DeceasedMiddleName3,
                        DeceasedLastName3: this.IntermentOrderForm.DeceasedLastName3,
                        DeceasedDateOfBirth3: this.IntermentOrderForm.DeceasedDateOfBirth1,
                        DeceasedDateOfDeath3: this.IntermentOrderForm.DeceasedDateOfDeath3,
                        RemarksFullBody3: this.IntermentOrderForm.RemarksFullBody3,
                        RemarksBone3: this.IntermentOrderForm.RemarksBone3,
                        DeceasedFirstname4: this.IntermentOrderForm.DeceasedFirstname4,
                        DeceasedMiddleName4: this.IntermentOrderForm.DeceasedMiddleName4,
                        DeceasedLastName4: this.IntermentOrderForm.DeceasedLastName4,
                        DeceasedDateOfBirth4: this.IntermentOrderForm.DeceasedDateOfBirth4,
                        DeceasedDateOfDeath4: this.IntermentOrderForm.DeceasedDateOfDeath4,
                        RemarksFullBody4: this.IntermentOrderForm.RemarksFullBody4,
                        RemarksBone4: this.IntermentOrderForm.RemarksBone4,
                        DeceasedFirstname5: this.IntermentOrderForm.DeceasedFirstname5,
                        DeceasedMiddleName5: this.IntermentOrderForm.DeceasedMiddleName5,
                        DeceasedLastName5: this.IntermentOrderForm.DeceasedLastName5,
                        DeceasedDateOfBirth5: this.IntermentOrderForm.DeceasedDateOfBirth5,
                        DeceasedDateOfDeath5: this.IntermentOrderForm.DeceasedDateOfDeath5,
                        RemarksFullBody5: this.IntermentOrderForm.RemarksFullBody5,
                        RemarksBone5: this.IntermentOrderForm.RemarksBone5,
                        DeceasedFirstname6: this.IntermentOrderForm.DeceasedFirstname6,
                        DeceasedMiddleName6: this.IntermentOrderForm.DeceasedMiddleName6,
                        DeceasedLastName6: this.IntermentOrderForm.DeceasedLastName6,
                        DeceasedDateOfBirth6: this.IntermentOrderForm.DeceasedDateOfBirth6,
                        DeceasedDateOfDeath6: this.IntermentOrderForm.DeceasedDateOfDeath6,
                        RemarksFullBody6: this.IntermentOrderForm.RemarksFullBody6,
                        RemarksBone6: this.IntermentOrderForm.RemarksBone6,
                        FirstIntermentUnderground: this.IntermentOrderForm.FirstIntermentUnderground,
                        SecondIntermentUnderground: this.IntermentOrderForm.SecondIntermentUnderground,
                        AboveGround: this.IntermentOrderForm.AboveGround,
                        WithSetsOfBones: this.IntermentOrderForm.WithSetsOfBones,
                        NumberSetsOfBones: this.IntermentOrderForm.NumberSetsOfBones,
                        LotDescription: this.IntermentOrderForm.LotDescription,
                        Standard: this.IntermentOrderForm.Standard,
                        Oversized: this.IntermentOrderForm.Oversized,
                        SpecialOversized: this.IntermentOrderForm.SpecialOversized,
                        SpecialOversizedMeasure: this.IntermentOrderForm.SpecialOversizedMeasure,
                        OwnerAddress: this.IntermentOrderForm.OwnerAddress,
                        OwnerTelephoneNumber: this.IntermentOrderForm.OwnerTelephoneNumber,
                        AuthorizationOfRelative: this.IntermentOrderForm.AuthorizationOfRelative,
                        RelativeFirstName: this.IntermentOrderForm.RelativeFirstName,
                        RelativeMiddleName: this.IntermentOrderForm.RelativeMiddleName,
                        RelativeLastName: this.IntermentOrderForm.RelativeLastName,

                    };
                    axios.post('../../api/Transaction/GenerateVaultSpecificationForm', param)
                        .then(response => {
                            if (response.data.IsSuccessful) {
                                alert(response.data.Messages);
                            }
                            else {
                                alert(response.data.Messages);
                            }
                        });
                }
            },
            //END GENERATE INTERMENT FORMS

            GetProvince: async function (ProvinceIdKey) {
                try {
                    const response = await axios.get(this.APIURL + 'api/Reference/GetProvince?id=' + ProvinceIdKey + '&projectCode=HO');
                    return response.data.Description;
                } catch (error) {
                    console.error('Error fetching province:', error);
                    throw error;
                }
            },
            GetTown: async function (TownIdKey) {
                try {
                    const response = await axios.get(this.APIURL + 'api/Reference/GetTownOrCity?id=' + TownIdKey + '&projectCode=HO');
                    return response.data.Description;
                } catch (error) {
                    console.error('Error fetching town:', error);
                    throw error;
                }
            },
            ClearSignature: function () {
                this.signaturePad.clear();
            },
            DownloadFile: function (filePath) {
                filePath = filePath.replace("~/", "../../");
                const link = document.createElement('a');
                link.href = filePath;  // The file path or URL where the file is hosted
                link.download = filePath.split('/').pop();  // Set the filename for download (optional)
                link.click();
            },
        },
        mounted: function () {
            this.GetStatuses();
            this.GetAppointments();

            this.signatureCanvas = document.getElementById('signatureCanvas');
            this.signaturePad = new SignaturePad(this.signatureCanvas, {
                minWidth: 0.5, // Minimum width of the stroke
                maxWidth: 2.5, // Maximum width of the stroke
                throttle: 16,  // Minimum time (in milliseconds) between sampled points
                velocityFilterWeight: 0.7, // Weight of low-pass filter to calculate velocity
                penColor: 'rgb(0, 0, 0)'
            });
        }
    });

})

