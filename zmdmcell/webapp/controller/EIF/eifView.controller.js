var that, rowContextPathz, rowContextPathb, pfid, newform, sPernr;
var attIdentifier, coun1, coun2, coun3, coun4, AttachModel;

sap.ui.define([
    "sap/ui/core/mvc/Controller"
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (Controller) {
        "use strict";
        var EIFData, ReviewModel, AuthData, iTableRowIndex;
        return Controller.extend("masterdmcell.controller.EIF.eifView", {
            onInit: function () {
                that = this;
                that.fnattachEvent();
                this.getOwnerComponent().getRouter().getRoute('eifView').attachPatternMatched(this._onObjectMatched, this);
                // json files for attachment

                // var oAttModelHdr = this.getOwnerComponent().getModel("Attachment");
                // var uplContHdr = this.getView().byId("fAttColHdr");  
                // uplContHdr.setModel(oAttModelHdr,"AttModel");
            },
            // onAfterRendering: function () {
            //     that.fnattachEvent();
            //     this.getOwnerComponent().getRouter().getRoute('eifView').attachPatternMatched(this._onObjectMatched, this);

            // },

            _onObjectMatched: function (oEvent) {
                var CaseId = oEvent.getParameter('arguments').CaseId;
                if (CaseId !== "" && CaseId !== undefined) {
                    var index = CaseId.indexOf("-");
                    var CaseIdDisplayVal = CaseId.slice(0, index) + "/" + CaseId.slice(index + 1);

                    this.getView().byId("icid").setValue(CaseIdDisplayVal);
                }

                else {
                    this.getView().byId("icid").setValue("");
                }

                var UprnV = oEvent.getParameter('arguments').Uprn;

                if (UprnV !== "" && UprnV !== undefined) {
                    var Uprn = UprnV.split("-")[0] + "-" + UprnV.split("-")[1] + "/" + UprnV.split("-")[2] + "/" + UprnV.split("-")[3] + "/" + UprnV.split("-")[4] + "/" + UprnV.split("-")[5] + "/" + UprnV.split("-")[6] + "/" + UprnV.split("-")[7] + "-" + UprnV.split("-")[8];

                }
                else {
                    var Uprn = UprnV;
                }


                var Pfid = oEvent.getParameter('arguments').Pfid;
                sPernr = Pfid;
                var QueueRefNo = oEvent.getParameter('arguments').QueueRefNo;
                // new UAT changes
                var AdminRefNo = oEvent.getParameter('arguments').AdminRefNo;
                newform = oEvent.getParameter('arguments').newform;
                //    newform1 = newform;
                var oAttModelHdr = this.getOwnerComponent().getModel("Attachment");
                var uplContHdr = this.getView().byId("fAttColHdr");
                uplContHdr.setModel(oAttModelHdr, "AttModel");



                that.oDataFetch(oEvent, CaseId, QueueRefNo, UprnV, Pfid, AdminRefNo, newform);



                //-----UAT changes ------------
                AuthData = {
                    "results":
                        [

                            { "text": "Managing Director and Chief Executive officer", "key": "1", "Index": "8" },
                            { "text": "Executive Director", "key": "2", "Index": "7" },
                            { "text": "General Manager HRM", "key": "3", "Index": "6" },
                            { "text": "Deputy General HRM", "key": "4", "Index": "5" },
                            { "text": "Assistant General Manager HRM", "key": "5", "Index": "4" },
                            { "text": "Zonal Manager", "key": "6", "Index": "3" },
                            { "text": "Deputy Zonal Manager", "key": "7", "Index": "2" },
                            { "text": "Chief Manager", "key": "8", "Index": "1" }

                        ]
                }





                var date = new Date();
                this.getView().getModel("oGlobalModel").setProperty("/minDateMonthYr", new Date('1900', '01', '01'));
                this.getView().getModel("oGlobalModel").setProperty("/maxDateMonthYr", new Date(date.getFullYear(), date.getMonth(), date.getDate()));

                this.getView().getModel("oGlobalModel").setProperty("/Abeyance", false);
                this.getView().getModel("oGlobalModel").setProperty("/Deceased", false);

                this.getView().getModel("oGlobalModel").setProperty("/Sanction", false);
                this.getView().getModel("oGlobalModel").setProperty("/Rejection", false);

                this.getView().getModel("oGlobalModel").setProperty("/PSanction", false);
                this.getView().getModel("oGlobalModel").setProperty("/PRejection", false);

                this.getView().getModel("oGlobalModel").setProperty("/Prosecution", false);
                this.getView().getModel("oGlobalModel").setProperty("/Investigation", false);

                this.getView().getModel("oGlobalModel").setProperty("/TermBRAct", false);

                this.getView().getModel("oGlobalModel").setProperty("/AdminAction", false);
                this.getView().getModel("oGlobalModel").setProperty("/DicsAction", false);

                this.onAbeyChange();
                this.onStaffStatusSelect();
                this.onInvDecisionSelect();
                this.onProsecutionSelect();
                this.onProsConductSelect();
                this.onInvConductSelect();
                this.onSelectTermBRAct();
                // this.onChangeDOA();
                // this.onChangeRevoAppDate();
                // this.onChangeRevoDate();




                this.getView().byId("idInpuCaseDetials").setValueState("None");
                this.getView().byId("idInpRemarksRej").setValueState("None");
                this.getView().byId("idProsecutionDeci").setValueState("None");
                this.getView().byId("dpInvst").setValueState("None");
                this.getView().byId("iAccCase").setValueState("None");
                this.getView().byId("iRemCase").setValueState("None");
                this.getView().byId("dpInvsdt").setValueState("None");
                this.getView().byId("dpInvdt").setValueState("None");

                this.getView().byId("pDisAction").setVisible(false);

            },

            onPressBack: function () {
                this.getOwnerComponent().getRouter().navTo("eifOverview");
            },

            handleFullScreen: function () {
                var sLayout = "MidColumnFullScreen";
                this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
                this.getView().byId("idFull").setVisible(false);
                this.getView().byId("idExitFull").setVisible(true);
            },

            handleExitFullScreen: function () {
                var sLayout = "TwoColumnsMidExpanded";
                this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
                this.getView().byId("idFull").setVisible(true);
                this.getView().byId("idExitFull").setVisible(false);
            },

            //------UAT canges  START----------

            fnAddRowReview: function (oEvent) {
                debugger
                var len = this.getView().byId("idTblRew").getItems().length;

                var RewDate = this.getView().byId("idTblRew").getItems()[len - 1].getCells()[1].getDateValue();

                if (RewDate !== null && RewDate !== "") {
                    var oModSch = '/ReviewSet/results/';
                    var coreModel = that.getView().getModel("EIFData");
                    var oModelData = that.getView().getModel("EIFData").getProperty(oModSch);

                    // var coreModel = that.getView().getModel("ReviewModel");
                    // var oModelData = that.getView().getModel("ReviewModel").getProperty(oModSch);

                    if (oModelData != undefined) {
                        var len = oModelData.length;
                    }
                    else {
                        var len = 0;
                    }

                    var lineno = len + 1;

                    // if (lineno > 5)
                    //     return;

                    oModelData.push({
                        SequenceNo: lineno,
                        ReviewDate: null,
                        ReviewRemarks: ''

                    });

                    //     var dateInput = this.getView().byId("idRewDate").getDateValue();
                    //     if (dateInput !== null)
                    //         {
                    //         this.getView().byId("idRewDate").setMinDate(new Date(dateInput.getFullYear(), dateInput.getMonth(), dateInput.getDate() + 1));
                    // }
                    var oBinding = that.getView().byId("idTblRew").getBinding("items");
                    coreModel.refresh();
                    coreModel.updateBindings();


                    var lenNew = this.getView().byId("idTblRew").getItems().length;

                    var DateInput = this.getView().byId("idTblRew").getItems()[lenNew - 2].getCells()[1].getDateValue()
                    if (DateInput != null && DateInput !== "") {
                        this.getView().byId("idTblRew").getItems()[lenNew - 1].getCells()[1].setMinDate(new Date(DateInput.getFullYear(), DateInput.getMonth(), DateInput.getDate()));
                    }
                }
                else {
                    sap.m.MessageBox.show("Please Enter Review Detials in last row", {
                        icon: sap.m.MessageBox.Icon.ERROR,
                        title: "Error"
                    });
                }



            },


            fnDelRowReview: function (oEvent) {
                var oModSch = '/results/';
                // var coreModel = that.getView().getModel("ReviewModel");
                // var oModel = that.getView().getModel("ReviewModel");//.getProperty(oModSch);  

                var coreModel = that.getView().getModel("EIFData");
                var oModel = that.getView().getModel("EIFData");//.getProperty(oModSch); 

                var length = oModel.oData.ReviewSet.results.length;
                var lineno = length + 1;
                var id = oEvent.getSource().getId();
                var sPath1 = oEvent.getSource().oPropagatedProperties.oBindingContexts.EIFData.sPath;
                var Id = sPath1.split("/");
                var Id1 = Id[1];
                var index = Number(Id[3]);


                // var sPath1 = oEvent.getSource().oPropagatedProperties.oBindingContexts.ReviewModel.sPath;


                // if (index == 0 && oModel.oData.results.length == 1) {
                //     oModel.oData.results[index].SequenceNo = '';
                //     oModel.oData.results[index].ReviewDate = '';
                //     oModel.oData.results[index].ReviewRemarks = 1;

                // }
                // else {
                //     for (var i = index; i < length; i++) {
                //         if (i != length - 1) {
                //             oModel.oData.results[i] = oModel.oData.results[i + 1]
                //         }
                //     }

                //     if (index == length - 1)
                //         oModel.oData.results.splice(index, 1)
                //     else
                //         oModel.oData.results.splice(length - 1, 1);

                //     for (var i = 0; i < oModel.oData.results.length; i++) {
                //         oModel.oData.results[i].SequenceNo = i + 1;
                //     }
                // }


                if (index == 0 && oModel.oData.ReviewSet.results.length == 1) {
                    oModel.oData.ReviewSet.results[index].SequenceNo = 1;
                    oModel.oData.ReviewSet.results[index].ReviewDate = '';
                    oModel.oData.ReviewSet.results[index].ReviewRemarks = '';

                }
                else {
                    for (var i = index; i < length; i++) {
                        if (i != length - 1) {
                            oModel.oData.ReviewSet.results[i] = oModel.oData.ReviewSet.results[i + 1]
                        }
                    }

                    if (index == length - 1)
                        oModel.oData.ReviewSet.results.splice(index, 1)
                    else
                        oModel.oData.ReviewSet.results.splice(length - 1, 1);

                    for (var i = 0; i < oModel.oData.ReviewSet.results.length; i++) {
                        oModel.oData.ReviewSet.results[i].SeqNo = i + 1;
                    }
                }

                coreModel.refresh();
                coreModel.updateBindings();

            },




            onSubmitAdmin: function () {
                debugger;
                // if (this.newFeildsMandtValidation()) {
                //     this.onCreate("A");
                // }

                if (this.newFeildsMandtValidation()) {

                    var para = that.fnCheckMand();
                    if (para == 0) {
                        that.onCreate("A");
                    } else {
                        sap.m.MessageBox.show("Please correct screen Error", {
                            icon: sap.m.MessageBox.Icon.ERROR,
                            title: "Error"
                        });
                        return 0;
                    }
                }

            },

            onSelectTermBRAct: function () {
                this.getView().byId("seltfrc").setValueState("None");
                if (this.getView().byId("seltfrc").getSelectedKey() === "Yes") {
                    this.getView().getModel("oGlobalModel").setProperty("/TermBRAct", true);
                }
                else {
                    this.getView().getModel("oGlobalModel").setProperty("/TermBRAct", false);
                }
            },

            newFeildsMandtValidation: function () {

                if (this.getView().byId("idSelAbey").getSelectedKey() === "" && this.getView().byId("pDisAction").getVisible() === true) {
                    that.getView().byId("idSelAbey").setValueState("Error");
                    sap.m.MessageBox.show("Please fill Mandatory Fields", {
                        icon: sap.m.MessageBox.Icon.ERROR,
                        title: "Error"
                    });
                    return false;
                }

                if (this.getView().byId("idAbeyStartDate").getValue() === "" && this.getView().byId("idAbeyStartDate").getVisible() === true) {
                    that.getView().byId("idAbeyStartDate").setValueState("Error");
                    sap.m.MessageBox.show("Please fill Mandatory Fields", {
                        icon: sap.m.MessageBox.Icon.ERROR,
                        title: "Error"
                    });
                    return false;
                }

                if (this.getView().byId("idDeceasedDate").getValue() === "" && this.getView().byId("idDeceasedDate").getVisible() === true) {
                    that.getView().byId("idDeceasedDate").setValueState("Error");
                    sap.m.MessageBox.show("Please fill Mandatory Fields", {
                        icon: sap.m.MessageBox.Icon.ERROR,
                        title: "Error"
                    });
                    return false;
                }

                if (this.getView().byId("GroupA").getSelectedIndex() === -1 && that.getView().byId("pDisAction").getVisible() === true) {
                    sap.m.MessageBox.show("Please select option for IAC Perception", {
                        icon: sap.m.MessageBox.Icon.ERROR,
                        title: "Error"
                    });
                    return false;
                }

                if (this.getView().byId("GroupB").getSelectedIndex() === -1 && that.getView().byId("pDisAction").getVisible() === true) {
                    sap.m.MessageBox.show("Please select option for Vigilance Perception", {
                        icon: sap.m.MessageBox.Icon.ERROR,
                        title: "Error"
                    });
                    return false;
                }
                if (this.getView().byId("idSelInvDeci").getSelectedKey() === "" && this.getView().byId("idSelInvDeci").getVisible() === true) {
                    that.getView().byId("idSelInvDeci").setValueState("Error");
                    sap.m.MessageBox.show("Please fill Mandatory Fields", {
                        icon: sap.m.MessageBox.Icon.ERROR,
                        title: "Error"
                    });
                    return false;
                }

                if (this.getView().byId("idInpuCaseDetials").getValue() === "" && this.getView().byId("idInpuCaseDetials").getVisible() === true) {
                    that.getView().byId("idInpuCaseDetials").setValueState("Error");
                    sap.m.MessageBox.show("Please fill Mandatory Fields", {
                        icon: sap.m.MessageBox.Icon.ERROR,
                        title: "Error"
                    });
                    return false;
                }
                if (this.getView().byId("idInpRemarksRej").getValue() === "" && this.getView().byId("idInpRemarksRej").getVisible() === true) {
                    that.getView().byId("idInpRemarksRej").setValueState("Error");
                    sap.m.MessageBox.show("Please fill Mandatory Fields", {
                        icon: sap.m.MessageBox.Icon.ERROR,
                        title: "Error"
                    });
                    return false;
                }

                if (this.getView().byId("idProsecutionDeci").getSelectedKey() === "" && this.getView().byId("idProsecutionDeci").getVisible() === true) {
                    that.getView().byId("idProsecutionDeci").setValueState("Error");
                    sap.m.MessageBox.show("Please fill Mandatory Fields", {
                        icon: sap.m.MessageBox.Icon.ERROR,
                        title: "Error"
                    });
                    return false;
                }
                if (this.getView().byId("dpInvst").getValue() === "" && this.getView().byId("dpInvst").getVisible() === true) {
                    that.getView().byId("dpInvst").setValueState("Error");
                    sap.m.MessageBox.show("Please fill Mandatory Fields", {
                        icon: sap.m.MessageBox.Icon.ERROR,
                        title: "Error"
                    });
                    return false;
                }
                if (this.getView().byId("dpInvrt").getValue() === "" && this.getView().byId("dpInvrt").getVisible() === true) {
                    that.getView().byId("dpInvrt").setValueState("Error");
                    sap.m.MessageBox.show("Please fill Mandatory Fields", {
                        icon: sap.m.MessageBox.Icon.ERROR,
                        title: "Error"
                    });
                    return false;
                }

                if (this.getView().byId("iAccCase").getValue() === "" && this.getView().byId("iAccCase").getVisible() === true) {
                    that.getView().byId("iAccCase").setValueState("Error");
                    sap.m.MessageBox.show("Please fill Mandatory Fields", {
                        icon: sap.m.MessageBox.Icon.ERROR,
                        title: "Error"
                    });
                    return false;
                }
                if (this.getView().byId("iRemCase").getValue() === "" && this.getView().byId("iRemCase").getVisible() === true) {
                    that.getView().byId("iRemCase").setValueState("Error");
                    sap.m.MessageBox.show("Please fill Mandatory Fields", {
                        icon: sap.m.MessageBox.Icon.ERROR,
                        title: "Error"
                    });
                    return false;
                }
                if (this.getView().byId("dpInvsdt").getValue() === "" && this.getView().byId("dpInvsdt").getVisible() === true) {
                    that.getView().byId("dpInvsdt").setValueState("Error");
                    sap.m.MessageBox.show("Please fill Mandatory Fields", {
                        icon: sap.m.MessageBox.Icon.ERROR,
                        title: "Error"
                    });
                    return false;
                }
                if (this.getView().byId("dpInvdt").getValue() === "" && this.getView().byId("dpInvdt").getVisible() === true) {
                    that.getView().byId("dpInvdt").setValueState("Error");
                    sap.m.MessageBox.show("Please fill Mandatory Fields", {
                        icon: sap.m.MessageBox.Icon.ERROR,
                        title: "Error"
                    });
                    return false;
                }

                return true;



            },


            validateDateValueReview: function (oEvent) {

                var that = this;
                var DateInput = oEvent.getSource().getDateValue();
                for (var i = 1; i < this.getView().byId("idTblRew").getItems().length; i++) {
                    if (DateInput != null && DateInput !== "") {
                        this.getView().byId("idTblRew").getItems()[i].getCells()[1].setMinDate(new Date(DateInput.getFullYear(), DateInput.getMonth(), DateInput.getDate()));
                    }


                }

                var len = this.getView().byId("idTblRew").getItems().length;
                var LastRevDatew = this.getView().byId("idTblRew").getItems()[len - 1].getCells()[1].getDateValue();
                if (LastRevDatew !== null && LastRevDatew !== "") {

                    this.getView().byId("dprADt1").setMinDate(new Date(LastRevDatew.getFullYear(), LastRevDatew.getMonth(), LastRevDatew.getDate()));
                }
                var selectedRowIndex = Number(oEvent.getSource().getId().split("--")[oEvent.getSource().getId().split("--").length - 1].split("-")[1]);
                var dateInput = oEvent.getSource().getDateValue();
                oEvent.getSource().setValueState("None");


                if (selectedRowIndex > 0) {
                    var revDate = EIFData.oData.ReviewSet.results[selectedRowIndex - 1].ReviewDate;
                    revDate = new Date(revDate.getFullYear(), revDate.getMonth(), revDate.getDate());
                    if (dateInput < revDate) {
                        sap.m.MessageBox.show(" Entered Date Cannot be less than previous Review Date. ", {
                            icon: sap.m.MessageBox.Icon.error,
                            title: "Error"
                        });

                        oEvent.getSource().setValue("");
                        oEvent.getSource().setValueState("Error");


                    }
                    if (EIFData.oData.ReviewSet.results[selectedRowIndex + 1] !== undefined && EIFData.oData.ReviewSet.results[selectedRowIndex + 1].ReviewDate !== "" && EIFData.oData.ReviewSet.results[selectedRowIndex + 1].ReviewDate !== null) {
                        var revDate = EIFData.oData.ReviewSet.results[selectedRowIndex + 1].ReviewDate;
                        revDate = new Date(revDate.getFullYear(), revDate.getMonth(), revDate.getDate());
                        if (dateInput > revDate) {
                            sap.m.MessageBox.show(" Entered Date Cannot be greater than next Review Date. ", {
                                icon: sap.m.MessageBox.Icon.error,
                                title: "Error"
                            });

                            oEvent.getSource().setValue("");
                            oEvent.getSource().setValueState("Error");

                        }
                    }

                }
                if (selectedRowIndex == 0) {
                    if (this.getView().byId("dpADt").getDateValue() != null || this.getView().byId("dpADt").getDateValue() !== "") {

                        if (dateInput < this.getView().byId("dpADt").getDateValue()) {
                            sap.m.MessageBox.show("Entered Review Date Cannot be less than Date of Action ", {
                                icon: sap.m.MessageBox.Icon.error,
                                title: "Error"
                            });

                            oEvent.getSource().setValue("");
                            oEvent.getSource().setValueState("Error");
                        }

                    }
                    if (EIFData.oData.ReviewSet.results[selectedRowIndex + 1] !== undefined && EIFData.oData.ReviewSet.results[selectedRowIndex + 1].ReviewDate !== "" && EIFData.oData.ReviewSet.results[selectedRowIndex + 1].ReviewDate !== null) {
                        var revDate = EIFData.oData.ReviewSet.results[selectedRowIndex + 1].ReviewDate;
                        revDate = new Date(revDate.getFullYear(), revDate.getMonth(), revDate.getDate());
                        if (dateInput > revDate) {

                            sap.m.MessageBox.show(" Entered Date Cannot be greater than next Review Date. ", {
                                icon: sap.m.MessageBox.Icon.error,
                                title: "Error"
                            });

                            oEvent.getSource().setValue("");
                            oEvent.getSource().setValueState("Error");

                        }
                    }
                }
                this.getView().byId("dprADt1").setValue("");
                this.getView().byId("dpRdt").setValue("");


            },


            validateDateValueAbey: function (oEvent) {  // validation for all Dates in Sequence
                var that = this;
                var mandFields = ["idAbeyStartDate",
                    "idAbeyEndDate"];
                var selectedId = oEvent.getSource().getId().split("--")[oEvent.getSource().getId().split("--").length - 1];

                for (var i = 0; i < mandFields.length; i++) {
                    var dateInput = that.getView().byId(mandFields[i]).getDateValue();
                    if (selectedId === mandFields[i]) {
                        for (var j = i; j < mandFields.length - 1; j++) {
                            that.getView().byId(mandFields[i]).setValueState("None");
                            that.getView().byId(mandFields[j + 1]).setMinDate(new Date(dateInput.getFullYear(), dateInput.getMonth(), dateInput.getDate() + 1));
                            that.getView().byId(mandFields[j + 1]).setValue(null);
                        }
                        for (var k = i; k > 0; k--) {
                            that.getView().byId(mandFields[k - 1]).setMinDate(new Date('1900', '01', '01'));
                            if (dateInput < that.getView().byId(mandFields[k - 1]).getDateValue()) {
                                sap.m.MessageBox.show("Abeyance Start Date cannot be greater than End Date", {
                                    icon: sap.m.MessageBox.Icon.error,
                                    title: "Error"
                                });
                                this.getView().byId(mandFields[k - 1]).setValueState("Error");
                                break;
                            }
                            else {
                                this.getView().byId(mandFields[k - 1]).setValueState("None");
                            }
                        }

                    }

                }


            },

            onChangeDOA: function () {

                this.getView().byId("dpADt").setValueState("None");
                var DateInput = this.getView().byId("dpADt").getDateValue();

                if (this.getView().byId("idTblRew").getItems().length > 0) {
                    for (var i = 0; i < this.getView().byId("idTblRew").getItems().length; i++) {
                        if (DateInput != null && DateInput !== "") {
                            this.getView().byId("idTblRew").getItems()[i].getCells()[1].setMinDate(new Date(DateInput.getFullYear(), DateInput.getMonth(), DateInput.getDate()));
                        }


                    }
                }

                if (EIFData.oData.ReviewSet.results.length > 0 && EIFData.oData.ReviewSet.results[0].ReviewDate !== "" && EIFData.oData.ReviewSet.results[0].ReviewDate !== null) {
                    var nextDate = EIFData.oData.ReviewSet.results[0].ReviewDate;
                    nextDate = new Date(nextDate.getFullYear(), nextDate.getMonth(), nextDate.getDate());
                }
                else if (this.getView().byId("dprADt1").getDateValue() !== "" && this.getView().byId("dprADt1").getDateValue() !== null) {
                    var nextDate = this.getView().byId("dprADt1").getDateValue();

                }
                else if (this.getView().byId("dpRdt").getDateValue() !== "" && this.getView().byId("dpRdt").getDateValue() !== null) {
                    var nextDate = this.getView().byId("dpRdt").getDateValue();
                }
                else {
                    // var nextDate = DateInput;
                }

                if (nextDate !== "") {
                    if (DateInput > nextDate) {
                        sap.m.MessageBox.show("Date of Action cannot be greater than Review/Revocation Dates", {
                            icon: sap.m.MessageBox.Icon.error,
                            title: "Error"
                        });
                        this.getView().byId("dpADt").setValueState("Error");
                        this.getView().byId("dpADt").setValue("");
                        return;
                    }



                    else {
                        this.getView().byId("dpADt").setValueState("None");
                    }
                }


            },

            onChangeRevoAppDate: function (oEvent) {

                this.getView().byId("dprADt1").setValueState("None");
                var DateInput = this.getView().byId("dprADt1").getDateValue();
                if (DateInput !== null && DateInput !== "") {
                    that.getView().byId("dpRdt").setMinDate(new Date(DateInput.getFullYear(), DateInput.getMonth(), DateInput.getDate()));
                }
                var revTableIndex = Number(EIFData.oData.ReviewSet.results.length);
                if (revTableIndex > 0) {
                    var lastRevDate = EIFData.oData.ReviewSet.results[revTableIndex - 1].ReviewDate;
                    lastRevDate = new Date(lastRevDate.getFullYear(), lastRevDate.getMonth(), lastRevDate.getDate());
                    if (DateInput < lastRevDate) {
                        sap.m.MessageBox.show("Revocation Approval Date cannot be less than Review Date", {
                            icon: sap.m.MessageBox.Icon.error,
                            title: "Error"
                        });
                        this.getView().byId("dprADt1").setValueState("Error");
                        this.getView().byId("dprADt1").setValue("");
                        return;
                    }

                }
                if (this.getView().byId("dpADt").getDateValue() != "" && this.getView().byId("dpADt").getDateValue() != null) {
                    if (DateInput < this.getView().byId("dpADt").getDateValue()) {
                        sap.m.MessageBox.show("Revocation Approval Date cannot be less than Date of Action", {
                            icon: sap.m.MessageBox.Icon.error,
                            title: "Error"
                        });
                        this.getView().byId("dprADt1").setValueState("Error");
                        this.getView().byId("dprADt1").setValue("");
                        return;
                    }

                }


                if (that.getView().byId("dpRdt").getDateValue() != "" && that.getView().byId("dpRdt").getDateValue() != null) {
                    if (DateInput > that.getView().byId("dpRdt").getDateValue()) {
                        sap.m.MessageBox.show("Revocation Approval Date cannot be greater than Revocation Date", {
                            icon: sap.m.MessageBox.Icon.error,
                            title: "Error"
                        });
                        this.getView().byId("dprADt1").setValueState("Error");
                        this.getView().byId("dprADt1").setValue("");
                        //that.getView().byId("dpRdt").setValue("");
                        return;
                    }
                }
                // else {
                //     //setting next Revocation Min date 
                //     that.getView().byId("dpRdt").setMinDate(new Date(DateInput.getFullYear(), DateInput.getMonth(), DateInput.getDate()));
                // }
            },

            onChangeRevoDate() {
                this.getView().byId("dpRdt").setValueState("None");
                var DateInput = this.getView().byId("dpRdt").getDateValue();
                var revTableIndex = Number(EIFData.oData.ReviewSet.results.length);
                if (this.getView().byId("dprADt1").getDateValue() != "" && this.getView().byId("dprADt1").getDateValue() != null) {
                    if (DateInput < this.getView().byId("dprADt1").getDateValue()) {
                        sap.m.MessageBox.show("Revocation Date cannot be less than Revocation Approval Date", {
                            icon: sap.m.MessageBox.Icon.error,
                            title: "Error"
                        });
                        this.getView().byId("dpRdt").setValueState("Error");
                        this.getView().byId("dpRdt").setValue("");
                        return;
                    }

                }
                else if (revTableIndex > 0) {
                    var lastRevDate = EIFData.oData.ReviewSet.results[revTableIndex - 1].ReviewDate;
                    lastRevDate = new Date(lastRevDate.getFullYear(), lastRevDate.getMonth(), lastRevDate.getDate())
                    if (DateInput < lastRevDate) {
                        sap.m.MessageBox.show("Revocation Date cannot be less than Review Date", {
                            icon: sap.m.MessageBox.Icon.error,
                            title: "Error"
                        });
                        this.getView().byId("dpRdt").setValueState("Error");
                        this.getView().byId("dpRdt").setValue("");
                        return;
                    }

                }
                else if (this.getView().byId("dpADt").getDateValue() != "" && this.getView().byId("dpADt").getDateValue() != null) {
                    if (DateInput < this.getView().byId("dpADt").getDateValue()) {
                        sap.m.MessageBox.show("Revocation  Date cannot be less than Date of Action", {
                            icon: sap.m.MessageBox.Icon.error,
                            title: "Error"
                        });
                        this.getView().byId("dpRdt").setValueState("Error");
                        this.getView().byId("dpRdt").setValue("");
                        return;
                    }

                }
                else {
                    this.getView().byId("dpRdt").setValueState("None");
                }

            },


            validateDateValue: function (oEvent) {  // validation for all Dates in Sequence
                var that = this;
                var mandFields = [
                    // "idAbeyStartDate",
                    // "idAbeyEndDate",
                    //  "idDeceasedDate",
                    // "dprADt1",
                    //  "dpRdt",
                    "dpInvsdt", "dpInvdt", "dpInvst", "dpInvrt"];
                var selectedId = oEvent.getSource().getId().split("--")[oEvent.getSource().getId().split("--").length - 1];

                for (var i = 0; i < mandFields.length; i++) {
                    var dateInput = that.getView().byId(mandFields[i]).getDateValue();
                    if (selectedId === mandFields[i]) {
                        for (var j = i; j < mandFields.length - 1; j++) {
                            that.getView().byId(mandFields[i]).setValueState("None");
                            that.getView().byId(mandFields[j + 1]).setMinDate(new Date(dateInput.getFullYear(), dateInput.getMonth(), dateInput.getDate()));
                            that.getView().byId(mandFields[j + 1]).setValue(null);
                        }
                        for (var k = i; k > 0; k--) {
                            that.getView().byId(mandFields[k - 1]).setMinDate(new Date('1900', '01', '01'));
                            if (dateInput < that.getView().byId(mandFields[k - 1]).getDateValue()) {
                                sap.m.MessageBox.show(" Date entered cannot be greater than the previous dates. Either correct entered date or correct the previous date and enter all the dates again.", {
                                    icon: sap.m.MessageBox.Icon.error,
                                    title: "Error"
                                });
                                this.getView().byId(mandFields[k - 1]).setValueState("Error");
                                this.getView().byId(mandFields[k - 1]).setValue("");
                                break;
                            }
                            else {
                                this.getView().byId(mandFields[k - 1]).setValueState("None");
                            }
                        }

                    }

                }


            },

            onProsConductSelect: function () {
                if (this.getView().byId("selPros").getSelectedKey() === "Yes") {
                    this.getView().getModel("oGlobalModel").setProperty("/Prosecution", true);
                    this.getView().getModel("oGlobalModel").setProperty("/PSanction", false);
                    this.getView().getModel("oGlobalModel").setProperty("/PRejection", false);
                }

                else {
                    this.getView().getModel("oGlobalModel").setProperty("/Prosecution", false);
                    this.getView().getModel("oGlobalModel").setProperty("/PSanction", false);
                    this.getView().getModel("oGlobalModel").setProperty("/PRejection", false);
                }
            },

            onInvConductSelect: function () {
                if (this.getView().byId("selInv").getSelectedKey() === "Yes") {
                    this.getView().getModel("oGlobalModel").setProperty("/Investigation", true);
                    this.getView().getModel("oGlobalModel").setProperty("/Sanction", false);
                    this.getView().getModel("oGlobalModel").setProperty("/Rejection", false);
                }
                else {
                    this.getView().getModel("oGlobalModel").setProperty("/Investigation", false);
                    this.getView().getModel("oGlobalModel").setProperty("/Sanction", false);
                    this.getView().getModel("oGlobalModel").setProperty("/Rejection", false);

                }
            },

            onAbeyChange: function () {
                this.getView().byId("idSelAbey").setValueState("None");
                if (this.getView().byId("idSelAbey").getSelectedKey() === "y") {
                    this.getView().getModel("oGlobalModel").setProperty("/Abeyance", true);
                }
                else {
                    this.getView().getModel("oGlobalModel").setProperty("/Abeyance", false);
                }
            },

            onStaffStatusSelect: function () {
                this.getView().byId("selfrsc").setValueState("None");
                if (this.getView().byId("selfrsc").getSelectedKey() === "3") {
                    this.getView().getModel("oGlobalModel").setProperty("/Deceased", true);
                }
                else {
                    this.getView().getModel("oGlobalModel").setProperty("/Deceased", false);
                }
            },

            onInvDecisionSelect: function () {
                this.getView().byId("idSelInvDeci").setValueState("None");
                if (this.getView().byId("idSelInvDeci").getSelectedKey() === "Sanction") {
                    this.getView().getModel("oGlobalModel").setProperty("/Sanction", true);
                    this.getView().getModel("oGlobalModel").setProperty("/Rejection", false);
                }
                else if (this.getView().byId("idSelInvDeci").getSelectedKey() === "Rejection") {
                    this.getView().getModel("oGlobalModel").setProperty("/Sanction", false);
                    this.getView().getModel("oGlobalModel").setProperty("/Rejection", true);
                }
                else {
                    this.getView().getModel("oGlobalModel").setProperty("/Sanction", false);
                    this.getView().getModel("oGlobalModel").setProperty("/Rejection", false);
                }
            },

            onProsecutionSelect: function () {
                this.getView().byId("idProsecutionDeci").setValueState("None");
                if (this.getView().byId("idProsecutionDeci").getSelectedKey() === "Sanction") {
                    this.getView().getModel("oGlobalModel").setProperty("/PSanction", true);
                    this.getView().getModel("oGlobalModel").setProperty("/PRejection", false);
                }
                else if (this.getView().byId("idProsecutionDeci").getSelectedKey() === "Rejection") {
                    this.getView().getModel("oGlobalModel").setProperty("/PSanction", false);
                    this.getView().getModel("oGlobalModel").setProperty("/PRejection", true);
                }
                else {
                    this.getView().getModel("oGlobalModel").setProperty("/PSanction", false);
                    this.getView().getModel("oGlobalModel").setProperty("/PRejection", false);
                }
            },


            onSuspAuthSelect: function (oEvent) {

                var AuthModel = new sap.ui.model.json.JSONModel({ "results": [] });
                AuthModel.setDefaultBindingMode("TwoWay");
                that.getView().setModel(AuthModel, "AuthModel");

                var AuthModel1 = new sap.ui.model.json.JSONModel({ "results": [] });
                AuthModel1.setDefaultBindingMode("TwoWay");
                that.getView().setModel(AuthModel1, "AuthModel1");

                if (this.getView().byId("selsa").getSelectedKey() !== "") {

                    var key = Number(this.getView().byId("selsa").getSelectedKey());

                    for (var i = 0; i < key - 1; i++) {
                        AuthModel.oData.results.push({
                            "text": AuthData.results[i].text,
                            "key": AuthData.results[i].key
                        });
                    }

                    for (var i = 0; i < key; i++) {
                        AuthModel1.oData.results.push({
                            "text": AuthData.results[i].text,
                            "key": AuthData.results[i].key
                        });
                    }


                    AuthModel1.refresh();
                    AuthModel1.updateBindings();

                    AuthModel.refresh();
                    AuthModel.updateBindings();
                }

                if (oEvent !== undefined) {
                    this.fnChangeState(oEvent);
                }

            },


            //------UAT canges  END----------


            fnattachEvent: function () {
                //       
                ["dpADt", "dpRdt", "dptRdt", "icid", "idRewDate",
                    "dpInvsdt", "dpInvdt", "dpInvrt", "dprADt1", "dCol3", "dCol4"].forEach(function (item, index) {
                        that.getView().byId(item).attachBrowserEvent("keydown", function (e) {
                            if (e.keyCode !== 13 && e.keyCode !== 46 && e.keyCode !== 8) {
                                e.preventDefault();
                            }
                        });

                    });

            },

            setDisplayform: function () {


                var EIFData = that.getView().getModel("EIFData");

                this.getView().byId("iQRN").setValue(EIFData.oData.QueueRefNo);
                this.getView().byId("idAdminRef").setValue(EIFData.oData.AdminRefNo);
                this.getView().byId("iUPRN").setValue(EIFData.oData.Uprn);

                if (EIFData.oData.IACPerception === "Non-Vigilance") {
                    this.getView().byId("GroupA").setSelectedIndex(1);
                } else if (EIFData.oData.IACPerception === "Vigilance") {
                    this.getView().byId("GroupA").setSelectedIndex(0);
                }
                else if (EIFData.oData.IACPerception === "Others") {
                    this.getView().byId("GroupA").setSelectedIndex(2);
                }


                if (EIFData.oData.VigilancePerception === "Non-Vigilance") {
                    this.getView().byId("GroupB").setSelectedIndex(1);
                } else if (EIFData.oData.VigilancePerception === "Vigilance") {
                    this.getView().byId("GroupB").setSelectedIndex(0);
                }
                else if (EIFData.oData.VigilancePerception === "Others") {
                    this.getView().byId("GroupB").setSelectedIndex(2);
                }


                var oth1 = that.getView().byId("cb1").getSelected();
                var oth2 = that.getView().byId("cb2").getSelected();


                // var oth3 = that.getView().byId("cb3").getSelected();


                if (oth1 == true) {
                    that.getView().byId("pDisAction").setVisible(true);
                    that.getView().byId("btnuprn").setVisible(true);
                }
                else {
                    that.getView().byId("pDisAction").setVisible(false);
                    that.getView().byId("btnuprn").setVisible(false);
                }
                if (oth2 == true) {
                    that.getView().byId("pAdAction").setVisible(true);
                    that.getView().byId("btnAdmin").setVisible(true);
                    that.onSuspAuthSelect();

                }
                else {
                    that.getView().byId("pAdAction").setVisible(false);
                    that.getView().byId("btnAdmin").setVisible(false);
                }
                // if (oth3 == true) {
                //     that.getView().byId("pAdtAction").setVisible(true);
                // }

                var enble;

                //--------UAT changes, based on second Stage flag----

                // if (EIFData.oData.Uprn != "") {
                //     enble = false;
                // } else {
                // enble = true;
                // }


                if (EIFData.oData.SecondStageFlag === true) {
                    enble = false;
                } else {
                    enble = true;
                }
                //----------------------------

                ["idSelAbey", "iadBranch", "selfrsc", "idDeceasedDate", "cb1", "cb2", "icid",
                    "ilpasc", "selAdAc", "dpADt", "iadzone", "selfrc",
                    "ifn", "izamt", "izamtrec", "cb4", "cb5", "cb6", "selsa", "dprADt1", "iSusReason", "selra",
                    "dpRdt", "selrea", "irem1", "seltfrc", "dptRdt",
                    "selArea", "itrem2", "selInv", "selInvr", "dpInvsdt",
                    "dpInvdt", "selComAu", "selPInv", "dpInvst", "dpInvrt", "selCoAu", "bCol6", "baddrow",
                    "iAccCase", "iRemCase"

                ].forEach(function (item) {
                    that.getView().byId(item).setEnabled(enble);
                });
                that.getView().byId("btnSave").setEnabled(enble);
                that.getView().byId("btnuprn").setEnabled(enble);
                that.getView().byId("tActiontable").getItems().forEach(function (item, i) {
                    item.getCells().forEach(function (cell, j) {
                        if (cell.getEnabled()) {
                            cell.setEnabled(enble);
                        }

                    });
                });

                // that.setAttachments(); //to Set Attachment Data
                // that.onAbeyChange();
                // that.onStaffStatusSelect();
                // that.onInvDecisionSelect();
                // that.onProsecutionSelect();
                // that.onProsConductSelect();
                // that.onInvConductSelect();
                // that.onSelectTermBRAct();
                that.onChangeDOA();
                // that.onChangeRevoAppDate();
                // that.onChangeRevoDate();

                var len = this.getView().byId("idTblRew").getItems().length;
                var LastRevDatew = this.getView().byId("idTblRew").getItems()[len - 1].getCells()[1].getDateValue();
                if (LastRevDatew !== null && LastRevDatew !== "") {
                    this.getView().byId("dprADt1").setMinDate(new Date(LastRevDatew.getFullYear(), LastRevDatew.getMonth(), LastRevDatew.getDate()));
                }
            },

            setAttachments: function () {
                var oModel = that.getView().getModel("EIFData");
                var attLen = oModel.oData.AttachmentSet.results.length;

                coun1 = +oModel.oData.ATTCH_COUNT1;
                coun2 = +oModel.oData.ATTCH_COUNT2;
                coun3 = +oModel.oData.ATTCH_COUNT3;
                coun4 = +oModel.oData.ATTCH_COUNT4;


                var attCtr = 0;
                var AttLenHdr = 0;
                var rec = "";
                var oData = "";
                var uplContHdr = that.getView().byId("fAttColHdr").getModel("AttModel");
                var attModHdr = uplContHdr.getData();
                var DocType, dec_url, selDt, mapDt;
                for (attCtr = 0; attCtr < attLen; attCtr++) {


                    selDt = new Date(oModel.oData.AttachmentSet.results[attCtr].Erfdt);
                    mapDt = selDt.getFullYear() + '/' + (selDt.getMonth() + 1) + '/' + selDt.getDate();
                    dec_url = decodeURIComponent(oModel.oData.AttachmentSet.results[attCtr].Uri);
                    DocType = (oModel.oData.AttachmentSet.results[attCtr].Identifier).substring(0, 4);

                    rec = {

                        "Identifier": '' + oModel.oData.AttachmentSet.results[attCtr].Identifier + '',
                        "mimeType": '' + oModel.oData.AttachmentSet.results[attCtr].Mimetype + '',
                        "fileName": '' + oModel.oData.AttachmentSet.results[attCtr].FileName + '',
                        // "uploadedDate" : '' + new Date(mapDt) + '',  
                        "docType": '' + DocType + '',
                        "Uri": dec_url
                    };

                    attModHdr.items.unshift(rec);
                    AttLenHdr = AttLenHdr + 1;
                };
                var pItemsHdr = attModHdr.items;
                pItemsHdr.splice(AttLenHdr, 1);
                uplContHdr.setData(attModHdr);
                var attModel = that.getView().byId("fAttColHdr").getModel("AttModel").getData();
            },

            convertSlashToDash: function (Slash) {
                return Slash.split("/").join("-");
            },

            oDataFetch: function (oEvent, CaseId, QueueRefNo, Uprn, Pfid, AdminRefNo, newform) {
                if (Pfid == "" || Pfid == null) {
                    // if(newform1=="y")
                    // {

                    Pfid = that.getView().byId("ipfd").getValue();
                    if (Pfid == "") {
                        Pfid = that.getView().byId("ipfd").getValue();
                    }
                    // }else{
                    //     Pfid = that.getView().byId("ipfd").getValue();
                    // }
                    if (CaseId == undefined) {
                        CaseId = '';
                    }
                    if (QueueRefNo == undefined) {
                        QueueRefNo = '';
                    }
                    if (Uprn == undefined) {
                        Uprn = '';

                    }
                    if (AdminRefNo == undefined) {
                        AdminRefNo = '';
                    }

                }
                if (newform == "y") {

                    // that.getView().byId("ipfd").setVisible(false);
                    // that.getView().byId("ipfd1").setVisible(true);
                    // that.getView().byId("lpfid1").setVisible(true);


                } else if (newform == "n") {

                    // that.getView().byId("ipfd").setVisible(true);
                    // that.getView().byId("ipfd1").setVisible(false);
                    // that.getView().byId("lpfid").setVisible(true);

                }
                if (Pfid == "" && Uprn == "" && QueueRefNo == "" && CaseId == "" && AdminRefNo == "") {

                } else {
                    if (CaseId == undefined) {
                        CaseId = '';
                    } else {
                        CaseId = that.convertSlashToDash(CaseId);
                    }

                    if (QueueRefNo == undefined) {
                        QueueRefNo = '';
                    }
                    if (Uprn == undefined) {
                        Uprn = '';
                    } else {
                        Uprn = that.convertSlashToDash(Uprn);
                    }
                    // else {
                    //      Uprn = Uprn.split("/")[0] + "-" + Uprn.split("/")[1] + "-" + Uprn.split("/")[2] + "-" + Uprn.split("/")[3] + "-" + Uprn.split("/")[4] + "-" + Uprn.split("/")[5] + "-" + Uprn.split("/")[6];
                    // }
                    if (AdminRefNo == undefined) {
                        AdminRefNo = '';
                    } else {
                        AdminRefNo = that.convertSlashToDash(AdminRefNo);
                    }

                    sap.ui.core.BusyIndicator.show(0);
                    that.getView().getModel("EIF").read("/dm_eif_formSet(CaseId='" + CaseId + "',QueueRefNo='" + QueueRefNo + "',Uprn='" + Uprn + "',Pfid='" + Pfid + "',AdminRefNo='" + AdminRefNo + "')", { // ,SeqNo=''
                        urlParameters: {
                            "$expand": "ITEMS,AttachmentSet,ReviewSet"
                        },

                        success: function (oData, response) {

                            sap.ui.core.BusyIndicator.hide();
                            EIFData = new sap.ui.model.json.JSONModel(oData);
                            EIFData.setDefaultBindingMode("TwoWay");
                            that.getView().setModel(EIFData, "EIFData");
                            that.setDisplayform();
                            if (oData.FraudCase == "y") {
                                that.fnFraudSelect();
                            }
                            if (oData.INV_PROS == 'y') {
                                that.getView().byId("pInvAction").setVisible(true);
                            }

                            //----UAT3-----
                            for (var i = 0; i < oData.AttachmentSet.results.length; i++) {
                                oData.AttachmentSet.results[i].SeqNo = i + 1;
                                oData.AttachmentSet.results[i].SeqNo = oData.AttachmentSet.results[i].SeqNo.toString();
                            }
                            AttachModel = new sap.ui.model.json.JSONModel();
                            AttachModel.setData(oData.AttachmentSet.results);
                            this.getView().setModel(AttachModel, "AttachModel");



                        }.bind(this),
                        // error: function (oError, response) {
                        //     sap.ui.core.BusyIndicator.hide(0);
                        //     if (JSON.parse(oError.responseText).error.innererror.errordetails.length > 0) {
                        //         sMsg = JSON.parse(oError.responseText).error.innererror.errordetails[0].message;
                        //     } else {
                        //         var sMsg = $(oError.responseText).find('message').first().text();
                        //     }
                        //     sap.m.MessageBox.error(sMsg);
                        // }.bind(this)
                        error: (that._fBackEndInvocationError)
                    });
                }
            },
            fnhandleLinkPress: function () {

            },

            fnChangeState: function (oEvent) {

                var selfrsc = that.getView().byId(oEvent.getParameters().id).getSelectedKey();
                if (selfrsc != null || selfrsc != "") {
                    that.getView().byId(oEvent.getParameters().id).setValueState("None");
                }

            },
            fnCheckMand: function () {
                var returnPara = 0;
                var returnDate = 0;


                // var selfrsc = that.getView().byId("selfrsc").getSelectedKey();

                var oth1 = that.getView().byId("cb1").getSelected();
                var oth2 = that.getView().byId("cb2").getSelected();
                //  var oth3 = that.getView().byId("cb3").getSelected();



                if (oth1 == true) {
                    returnPara = that.fnCheckMandSch1();
                    //returnDate = that.
                }
                if (oth1 == false && oth2 == false) {
                    returnPara = 1;
                    that.getView().byId("cb1").setValueState("Error");
                    that.getView().byId("cb2").setValueState("Error");
                    //  that.getView().byId("cb3").setValueState("Error");

                }
                if (oth2 == true) {
                    ["dpADt", "iadzone", "iadBranch", "iSusReason"].forEach(function (item) {
                        if (that.getView().byId(item).getValue() == null || that.getView().byId(item).getValue() == ""
                        ) {
                            that.getView().byId(item).setValueState("Error");
                            returnPara = 1;
                        }
                    });

                    ["selsa", "selAdAc"].forEach(function (item) { // "selra", "selrea"
                        if (that.getView().byId(item).getSelectedKey() == null || that.getView().byId(item).getSelectedKey() == ""
                        ) {
                            that.getView().byId(item).setValueState("Error");
                            returnPara = 1;
                        }
                    });
                }

                // if (oth3 == true) {
                //     ["iadminia"].forEach(function (item) {
                //         if (that.getView().byId(item).getValue() == null || that.getView().byId(item).getValue() == ""
                //         ) {
                //             that.getView().byId(item).setValueState("Error");
                //             returnPara = 1;
                //         }
                //     });

                //     ["seltfrc"].forEach(function (item) {
                //         if (that.getView().byId(item).getSelectedKey() == null || that.getView().byId(item).getSelectedKey() == ""
                //         ) {
                //             that.getView().byId(item).setValueState("Error");
                //             returnPara = 1;
                //         }
                //     });
                // }


                ["selfrsc"].forEach(function (item) {
                    if (that.getView().byId(item).getSelectedKey() === null || that.getView().byId(item).getSelectedKey() === ""
                    ) {
                        that.getView().byId(item).setValueState("Error");
                        returnPara = 1;
                    }
                });
                //icid
                if (that.getView().byId("icid").getRequired() === true) {
                    if (that.getView().byId("icid").getValue() == "" || that.getView().byId("icid").getValue() == null) {
                        that.getView().byId("icid").setValueState("Error");
                        returnPara = 1;
                    }
                }

                ["cb1", "cb2", "selfrsc",
                    //"icid",
                    // "iadminia",
                    "seltfrc", "dpADt", "iadzone", "iadBranch",
                    "selsa", "selAdAc", "iSusReason"//, "selra", "selrea"
                ].forEach(function (item) {
                    if (that.getView().byId(item).getValueState() == "Error") {
                        returnPara = 1;
                    }
                });
                return returnPara;
            },
            setModelforSap: function () {
                var yModelData = that.getView().getModel("EIFData");

                ["ltb1scol2", "ltb1scol3", "ltb2col2", "ltb2col3", "col11R1tbl1", "col11R2tbl1", "col2R1tbl2",
                    "col3R1tbl2", "col4R1tbl2", "col5R1tbl2", "col3R2tbl2", "col2R2tbl2",
                    "col4R2tbl2", "col5R2tbl2", "col2R3tbl2", "col3R3tbl2", "col4R3tbl2",
                    "col5R3tbl2", "col2R3tbl3", "col3R3tbl3", "col4R3tbl3", "col5R3tbl3",
                    "col2R1tbl3", "col3R1tbl3", "col4R1tbl3", "col5R1tbl3", "col2R2tbl3",
                    "col3R2tbl3", "col4R2tbl3", "col5R2tbl3", "ltb2col2", "itTDS", "i0tOI",
                    "itIFI", "itIFD", "itSCGL", "itSCG", "itLCGS", "itLCGN", "i00BP"
                ].forEach(function (item, index) {

                    if (typeof that.getView().byId(item).getValue === 'function') {
                        if (that.getView().byId(item).getBindingInfo('value') != undefined) {
                            if (that.getView().byId(item).getBindingInfo('value').type != undefined) {
                                if (that.getView().byId(item).getBindingInfo('value').type.sName === 'Float') {
                                    if (that.getView().byId(item).getValue().trim() === '' || that.getView().byId(item).getValue().trim() === 0) {
                                        yModelData.setProperty(that.getView().byId(item).getBindingPath('value'), '0.00');
                                    } else {
                                        var value = that.getView().byId(item).getValue().replace(/,/gi, "");
                                        yModelData.setProperty(that.getView().byId(item).getBindingPath('value'), value.toString());
                                    }
                                }
                            }
                        }
                    }
                });

            },

            dateForSap: function (inDate) {
                var tdDt = new Date(inDate);
                var h = tdDt.getUTCHours();
                var min = tdDt.getUTCMinutes() + 1;
                var sec = tdDt.getUTCSeconds() + 1;

                var uDtYyyy = '';
                var year = '';
                var mth = '';
                var day = '';
                var month = '';
                var fDay = '';
                year = tdDt.getFullYear();
                mth = tdDt.getMonth();
                day = tdDt.getDate();

                if (mth < 10) {
                    month = (+(mth) + 1);
                    if (month < 10) {
                        month = "0" + month;
                    }
                } else
                    month = "" + (+(mth) + 1);
                if (day < 10)
                    fDay = '0' + day;
                else
                    fDay = "" + day;
                uDtYyyy = year + "-" + month + "-" + fDay;

                var outDate = uDtYyyy + "T" + h + ":" + min + ":" + sec;
                return outDate;
            },

            onCreate: function (InputFlag) {
                debugger;
                var SubModel = that.getView().getModel("EIFData");
                var jModel = new sap.ui.model.json.JSONModel();
                var sData = SubModel.getJSON();
                jModel.setJSON(sData);
                var Pfid = jModel.oData.Pfid;
                var oDateTimeInstance = sap.ui.core.format.DateFormat.getDateTimeInstance({
                    pattern: "yyyyMMddHHmmss"
                });
                var QueueRefNo = jModel.oData.QueueRefNo;
                var date = oDateTimeInstance.format(new Date());
                if (QueueRefNo === "" || QueueRefNo === undefined) {
                    QueueRefNo = "QUEREF" + oDateTimeInstance.format(new Date()) + Pfid;
                    jModel.oData.QueueRefNo = QueueRefNo;
                }

                var Uprn = jModel.oData.Uprn;
                if (Uprn !== "" && Uprn !== undefined) {
                    var uprnV = Uprn.split("/")[0] + "-" + Uprn.split("/")[1] + "-" + Uprn.split("/")[2] + "-" + Uprn.split("/")[3] + "-" + Uprn.split("/")[4] + "-" + Uprn.split("/")[5] + "-" + Uprn.split("/")[6];
                    jModel.oData.Uprn = uprnV;
                }
                else {
                    jModel.oData.Uprn = "";
                }

                var adm = jModel.oData.AdminRefNo;
                if (adm !== "" && adm !== undefined) {
                    jModel.oData.AdminRefNo = adm.split("/")[0] + "-" + adm.split("/")[1] + "-" + adm.split("/")[2];

                }
                else {
                    jModel.oData.AdminRefNo = "";
                }

                var idate1, idate2, idate3, idate4;
                for (var i = 0; i < jModel.oData.ITEMS.results.length; i++) {
                    for (var j = 1; j < jModel.oData.ITEMS.results.length; j++) {
                        if (i != j) {
                            if (jModel.oData.ITEMS.results[i].FromMiscDate !== null && jModel.oData.ITEMS.results[i].ToMiscDate !== null && jModel.oData.ITEMS.results[j].FromMiscDate !== null && jModel.oData.ITEMS.results[j].ToMiscDate !== null) {
                                idate1 = (jModel.oData.ITEMS.results[i].FromMiscDate).substring(0, 10);
                                idate2 = (jModel.oData.ITEMS.results[i].ToMiscDate).substring(0, 10);
                                idate3 = (jModel.oData.ITEMS.results[j].FromMiscDate).substring(0, 10);
                                idate4 = (jModel.oData.ITEMS.results[j].ToMiscDate).substring(0, 10);

                                var D_1 = idate1.split("-");
                                var D_2 = idate2.split("-");
                                var D_3 = idate3.split("-");
                                var D_4 = idate4.split("-");

                                var d1 = new Date(D_1[0], parseInt(D_1[1]) - 1, D_1[2]);
                                var d2 = new Date(D_2[0], parseInt(D_2[1]) - 1, D_2[2]);
                                var d3 = new Date(D_3[0], parseInt(D_3[1]) - 1, D_3[2]);
                                var d4 = new Date(D_4[0], parseInt(D_4[1]) - 1, D_4[2]);

                                if ((d3 > d1 && d3 < d2) || (d4 > d1 && d4 < d2)) {
                                    sap.m.MessageBox.show("Tenure for the two different branches can not be similar,Please check the Branch From & To Date", {
                                        icon: sap.m.MessageBox.Icon.error,
                                        title: "Error"
                                    });
                                    return 0;
                                }
                            }
                        }
                    }
                }
                for (var i = 0; i < jModel.oData.ITEMS.results.length; i++) {
                    if (jModel.oData.ITEMS.results[i].FromMiscDate != "" && jModel.oData.ITEMS.results[i].FromMiscDate != null)
                        jModel.oData.ITEMS.results[i].FromMiscDate = that.dateForSap(jModel.oData.ITEMS.results[i].FromMiscDate);
                    else
                        jModel.oData.ITEMS.results[i].FromMiscDate = null;

                    if (jModel.oData.ITEMS.results[i].ToMiscDate != "" && jModel.oData.ITEMS.results[i].ToMiscDate != null)
                        jModel.oData.ITEMS.results[i].ToMiscDate = that.dateForSap(jModel.oData.ITEMS.results[i].ToMiscDate);
                    else
                        jModel.oData.ITEMS.results[i].ToMiscDate = null;

                    if (jModel.oData.ITEMS.results[i].SeqNo === 0)
                        jModel.oData.ITEMS.results[i].SeqNo = null;


                    jModel.oData.ITEMS.results[i].Pfid = jModel.oData.Pfid;
                    jModel.oData.ITEMS.results[i].Uprn = jModel.oData.Uprn;
                    jModel.oData.ITEMS.results[i].QueueRefNo = jModel.oData.QueueRefNo;
                    jModel.oData.ITEMS.results[i].CaseId = jModel.oData.CaseId;
                }

                if (jModel.oData.InvSanctionDate != "" && jModel.oData.InvSanctionDate != null)
                    jModel.oData.InvSanctionDate = that.dateForSap(jModel.oData.InvSanctionDate);
                else
                    jModel.oData.InvSanctionDate = null;

                if (jModel.oData.InvRejectDate != "" && jModel.oData.InvRejectDate != null)
                    jModel.oData.InvRejectDate = that.dateForSap(jModel.oData.InvRejectDate);
                else
                    jModel.oData.InvRejectDate = null;

                if (jModel.oData.ProsSanctionDate != "" && jModel.oData.ProsSanctionDate != null)
                    jModel.oData.ProsSanctionDate = that.dateForSap(jModel.oData.ProsSanctionDate);
                else
                    jModel.oData.ProsSanctionDate = null;

                if (jModel.oData.ProsRejectDate != "" && jModel.oData.ProsRejectDate != null)
                    jModel.oData.ProsRejectDate = that.dateForSap(jModel.oData.ProsRejectDate);
                else
                    jModel.oData.ProsRejectDate = null;

                if (jModel.oData.SuspDateAction != "" && jModel.oData.SuspDateAction != null)
                    jModel.oData.SuspDateAction = that.dateForSap(jModel.oData.SuspDateAction);
                else
                    jModel.oData.SuspDateAction = null;

                if (jModel.oData.RevocationDate != "" && jModel.oData.RevocationDate != null)
                    jModel.oData.RevocationDate = that.dateForSap(jModel.oData.RevocationDate);
                else
                    jModel.oData.RevocationDate = null;



                if (jModel.oData.TermDate != "" && jModel.oData.TermDate != null)
                    jModel.oData.TermDate = that.dateForSap(jModel.oData.TermDate);
                else
                    jModel.oData.TermDate = null;

                if (jModel.oData.SuspDateAppr != "" && jModel.oData.SuspDateAppr != null)
                    jModel.oData.SuspDateAppr = that.dateForSap(jModel.oData.SuspDateAppr);
                else
                    jModel.oData.SuspDateAppr = null;

                //-----------UAT changes for new Date fields ----------

                for (var i = 0; i < jModel.oData.ReviewSet.results.length; i++) {
                    if (jModel.oData.ReviewSet.results[i].ReviewDate != "" && jModel.oData.ReviewSet.results[i].ReviewDate != null) {
                        jModel.oData.ReviewSet.results[i].ReviewDate = that.dateForSap(jModel.oData.ReviewSet.results[i].ReviewDate);
                        jModel.oData.ReviewSet.results[i].SequenceNo = String(jModel.oData.ReviewSet.results[i].SequenceNo);
                    }
                    else
                        jModel.oData.ReviewSet.results[i].ReviewDate = null;

                    jModel.oData.ReviewSet.results[i].Pernr = jModel.oData.Pfid;
                    jModel.oData.ReviewSet.results[i].Uprn = jModel.oData.UprnV;
                    jModel.oData.ReviewSet.results[i].QueueRefNo = jModel.oData.QueueRefNo;
                    jModel.oData.ReviewSet.results[i].CaseId = jModel.oData.CaseId;
                }

                if (jModel.oData.AbeyanceStartDate != "" && jModel.oData.AbeyanceStartDate != null)
                    jModel.oData.AbeyanceStartDate = that.dateForSap(jModel.oData.AbeyanceStartDate);
                else
                    jModel.oData.AbeyanceStartDate = null;

                if (jModel.oData.AbeyanceEndDate != "" && jModel.oData.AbeyanceEndDate != null)
                    jModel.oData.AbeyanceEndDate = that.dateForSap(jModel.oData.AbeyanceEndDate);
                else
                    jModel.oData.AbeyanceEndDate = null;

                if (jModel.oData.DeceasedDate != "" && jModel.oData.DeceasedDate != null)
                    jModel.oData.DeceasedDate = that.dateForSap(jModel.oData.DeceasedDate);
                else
                    jModel.oData.DeceasedDate = null;



                if (InputFlag === "A") {
                    jModel.oData.ActionType = "EX_ADMIN";
                }
                else if (InputFlag === "U") {
                    jModel.oData.ActionType = "EX_DISC";
                }
                else {
                    jModel.oData.ActionType = "SAVE";
                }



                if (that.getView().byId("GroupA").getSelectedIndex() == 0) {
                    jModel.oData.IACPerception = 'Vigilance';
                } else if (that.getView().byId("GroupA").getSelectedIndex() == 1) {
                    jModel.oData.IACPerception = 'Non-Vigilance';
                }
                else if (that.getView().byId("GroupA").getSelectedIndex() == 2) {
                    jModel.oData.IACPerception = 'Others';
                }


                if (that.getView().byId("GroupB").getSelectedIndex() == 0) {
                    jModel.oData.VigilancePerception = 'Vigilance';
                } else if (that.getView().byId("GroupB").getSelectedIndex() == 1) {
                    jModel.oData.VigilancePerception = 'Non-Vigilance';
                }
                else if (that.getView().byId("GroupB").getSelectedIndex() == 2) {
                    jModel.oData.VigilancePerception = 'Others';
                }


                var caseid = this.getView().byId("icid").getValue();
                if (caseid !== "") {
                    var index = caseid.indexOf("/");
                    var caseidV = caseid.slice(0, index) + "-" + caseid.slice(index + 1);
                }
                else {
                    var caseidV = "";
                }
                jModel.oData.CaseId = caseidV;

                //-------------END----------------------------------



                jModel.oData.Zamount = "" + jModel.oData.Zamount;
                jModel.oData.ZamountRecovered = "" + jModel.oData.ZamountRecovered;
                //  jModel.oData.REQ_TYPE = InputFlag;



                if (that.getView().byId("cb1").getSelected() == true) {
                    jModel.oData.Action1 = 'X';
                } if (that.getView().byId("cb2").getSelected() == true) {
                    jModel.oData.Action2 = 'X';
                }
                // if (that.getView().byId("cb3").getSelected() == true) {
                //     jModel.oData.SuspAdminAction = 'X';
                // }
                if (that.getView().byId("cb4").getSelected() == true) {
                    jModel.oData.FraudByBankStf = 'X';
                } if (that.getView().byId("cb5").getSelected() == true) {
                    jModel.oData.FraudByCustomer = 'X';
                }
                if (that.getView().byId("cb6").getSelected() == true) {
                    jModel.oData.FraudByOutsiders = 'X';
                }
                sap.ui.core.BusyIndicator.show();
                this.getView().getModel("EIF").create("/dm_eif_formSet", jModel.oData, {
                    success: function (oData, response) {
                        sap.ui.core.BusyIndicator.hide(0);

                        var bCompact = !!that.getView().$().closest(".sapUiSizeCompact").length;
                        if (oData.ActionType == "SAVE") {
                            var e = '';
                            //  that.oDataFetch(e, oData.CaseId, oData.QueueRefNo, oData.Uprn, oData.Pfid, oData.AdminRefNo, 'n');
                            sap.m.MessageBox.show("Form has been saved successfully against Queue Ref No:'" + oData.QueueRefNo + "'", {
                                icon: sap.m.MessageBox.Icon.success,
                                title: "Success"
                            });
                            if (oData.CaseId === "" || oData.CaseId === undefined) {
                                var CaseV = "";
                            } else {
                                var index = oData.CaseId.indexOf("/");
                                var CaseV = oData.CaseId.slice(0, index) + "-" + oData.CaseId.slice(index + 1);
                            }
                            if (oData.AdminRefNo === "" || oData.AdminRefNo === undefined) {
                                oData.AdminRefNo = "";
                            }
                            else {
                                var adm = oData.AdminRefNo;
                                oData.AdminRefNo = adm.split("/")[0] + "-" + adm.split("/")[1] + "-" + adm.split("/")[2];

                            }
                            if (oData.Uprn === "" || oData.Uprn === undefined) {
                                oData.Uprn = "";
                            }
                            else {
                                var Uprn = oData.Uprn;
                                oData.Uprn = Uprn.split("/")[0] + "-" + Uprn.split("/")[1] + "-" + Uprn.split("/")[2] + "-" + Uprn.split("/")[3] + "-" + Uprn.split("/")[4] + "-" + Uprn.split("/")[5] + "-" + Uprn.split("/")[6];

                            }
                            that.oDataFetch(e, CaseV, oData.QueueRefNo, oData.Uprn, oData.Pfid, oData.AdminRefNo, 'n');

                            return 0;
                        } else if (oData.ActionType == "EX_DISC") {
                            var e = '';

                            sap.m.MessageBox.show("Form has been submitted successfully against UPRN Ref No:'" + oData.Uprn + "' and Queue Ref No:'" + oData.QueueRefNo + "'", {
                                icon: sap.m.MessageBox.Icon.success,
                                title: "Success"
                            });
                            if (oData.CaseId === "" || oData.CaseId === undefined) {
                                var CaseV = "";
                            }
                            else {
                                var index = oData.CaseId.indexOf("/");
                                var CaseV = oData.CaseId.slice(0, index) + "-" + oData.CaseId.slice(index + 1);
                            }

                            if (oData.AdminRefNo === "" || oData.AdminRefNo === undefined) {
                                oData.AdminRefNo = "";
                            }
                            else {
                                var adm = oData.AdminRefNo;
                                oData.AdminRefNo = adm.split("/")[0] + "-" + adm.split("/")[1] + "-" + adm.split("/")[2];


                            }
                            if (oData.Uprn === "" || oData.Uprn === undefined) {
                                oData.Uprn = "";
                            }
                            else {
                                var Uprn = oData.Uprn;
                                oData.Uprn = Uprn.split("/")[0] + "-" + Uprn.split("/")[1] + "-" + Uprn.split("/")[2] + "-" + Uprn.split("/")[3] + "-" + Uprn.split("/")[4] + "-" + Uprn.split("/")[5] + "-" + Uprn.split("/")[6];

                            }
                            that.oDataFetch(e, CaseV, oData.QueueRefNo, oData.Uprn, oData.Pfid, oData.AdminRefNo, 'n');


                            return 0;

                        }

                        //-------- UAT changes----------
                        else if (oData.ActionType == "EX_ADMIN") {
                            var e = '';
                            sap.m.MessageBox.show("Form has been submitted successfully against Admin Ref No:'" + oData.AdminRefNo + "' and Queue Ref No:'" + oData.QueueRefNo + "'", {
                                icon: sap.m.MessageBox.Icon.success,
                                title: "Success"
                            });
                            if (oData.CaseId === "" || oData.CaseId === undefined) {
                                var CaseV = "";
                            }
                            else {
                                var index = oData.CaseId.indexOf("/");
                                var CaseV = oData.CaseId.slice(0, index) + "-" + oData.CaseId.slice(index + 1);
                            }
                            if (oData.AdminRefNo === "" || oData.AdminRefNo === undefined) {
                                oData.AdminRefNo = "";
                            }
                            else {
                                var adm = oData.AdminRefNo;
                                oData.AdminRefNo = adm.split("/")[0] + "-" + adm.split("/")[1] + "-" + adm.split("/")[2];

                            }
                            if (oData.Uprn === "" || oData.Uprn === undefined) {
                                oData.Uprn = "";
                            }
                            else {
                                var Uprn = oData.Uprn;
                                oData.Uprn = Uprn.split("/")[0] + "-" + Uprn.split("/")[1] + "-" + Uprn.split("/")[2] + "-" + Uprn.split("/")[3] + "-" + Uprn.split("/")[4] + "-" + Uprn.split("/")[5] + "-" + Uprn.split("/")[6];

                            }
                            that.oDataFetch(e, CaseV, oData.QueueRefNo, oData.Uprn, oData.Pfid, oData.AdminRefNo, 'n');

                            return 0;

                        }
                    }.bind(this),
                    // error: function (oError) {
                    //     sap.ui.core.BusyIndicator.hide(0);
                    //     if (JSON.parse(oError.responseText).error.innererror.errordetails.length > 0) {
                    //         sMsg = JSON.parse(oError.responseText).error.innererror.errordetails[0].message;
                    //     } else {
                    //         var sMsg = $(oError.responseText).find('message').first().text();
                    //     }
                    //     sap.m.MessageBox.error(sMsg);
                    // }.bind(this)
                    error: (that._fBackEndInvocationError)
                })
            },

            //Error call fn
            _fBackEndInvocationError: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();
                var sMsg;

                try {
                    if (JSON.parse(oData.responseText).error.innererror.errordetails.length > 0) {
                        sMsg = JSON.parse(oData.responseText).error.innererror.errordetails[0].message;
                    } else {
                        sMsg = oData.responseText;
                    }
                } catch (error) {
                    sMsg = oData.responseText;

                }
                sap.m.MessageBox.error(sMsg);
            },

            fnChangeInvReq: function (oEvent) {
                // var selInv = that.getView().byId("selInvr").getSelectedKey();

                ["selComAu", "selPInv", "selCoAu"
                ].forEach(function (item) {
                    that.getView().byId(item).setSelectedKey("");
                });
                ["dpInvsdt", "dpInvdt", "dpInvst", "dpInvrt"
                ].forEach(function (item) {
                    that.getView().byId(item).setDateValue(null);
                });

            },

            //earlier this method used for Ivestigation/Prosecution Select
            fnInvchange: function () {
                var selInv = that.getView().byId("selInv").getSelectedKey();
                if (selInv == "n") {
                    that.getView().byId("pInvAction").setVisible(false);

                    ["selInvr", "selComAu", "selPInv", "selCoAu"
                    ].forEach(function (item) {
                        that.getView().byId(item).setSelectedKey("");
                    });
                    ["dpInvsdt", "dpInvdt", "dpInvst", "dpInvrt"
                    ].forEach(function (item) {
                        that.getView().byId(item).setDateValue(null);
                    });



                } else if (selInv == "y") {
                    that.getView().byId("pInvAction").setVisible(true);
                }
            },

            onSave: function () {
                that.onCreate("S");
            },
            onSubmit: function () {
                debugger;
                //  that.onCreate("U");

                if (this.newFeildsMandtValidation()) {

                    var para = that.fnCheckMand();
                    if (para == 0) {
                        that.onCreate("U");
                    } else {
                        sap.m.MessageBox.show("Please correct screen Error", {
                            icon: sap.m.MessageBox.Icon.ERROR,
                            title: "Error"
                        });
                        return 0;
                    }
                }
            },
            fnFraudSelect: function () {
                var selInv = that.getView().byId("selfrc").getSelectedKey();
                if (selInv == "n") {
                    that.getView().byId("iFrn1").setVisible(false);
                    that.getView().byId("iFrn2").setVisible(false);
                    that.getView().byId("iFrn3").setVisible(false);
                    that.getView().byId("iFrn4").setVisible(false);
                    that.getView().byId("ifn").setVisible(false);
                    that.getView().byId("izamt").setVisible(false);
                    that.getView().byId("izamtrec").setVisible(false);
                    that.getView().byId("cb4").setVisible(false);
                    that.getView().byId("cb5").setVisible(false);
                    that.getView().byId("cb6").setVisible(false);

                    that.getView().byId("ifn").setValue("");
                    that.getView().byId("izamt").setValue("");
                    that.getView().byId("izamtrec").setValue("");
                    that.getView().byId("cb4").setSelected(false);
                    that.getView().byId("cb5").setSelected(false);
                    that.getView().byId("cb6").setSelected(false);


                } else if (selInv == "y") {
                    that.getView().byId("iFrn1").setVisible(true);
                    that.getView().byId("iFrn2").setVisible(true);
                    that.getView().byId("iFrn3").setVisible(true);
                    that.getView().byId("iFrn4").setVisible(true);
                    that.getView().byId("ifn").setVisible(true);
                    that.getView().byId("izamt").setVisible(true);
                    that.getView().byId("izamtrec").setVisible(true);
                    that.getView().byId("cb4").setVisible(true);
                    that.getView().byId("cb5").setVisible(true);
                    that.getView().byId("cb6").setVisible(true);

                }
            },
            fnChangeAction: function (oEvent) {


                // var oSelButton = oEvent.getSource().getId();
                var oSelButton = oEvent.getSource().getId().split("--")[2];
                var isSelected = oEvent.mParameters.selected;
                var oth1 = that.getView().byId("cb1").getSelected();
                var oth2 = that.getView().byId("cb2").getSelected();
                // var oth3 = that.getView().byId("cb3").getSelected();

                if (oth1 === false && oth2 === false) {
                    that.getView().byId("lcssid").setRequired(false);
                }

                // that.getView().byId("cb3").setValueState("None");
                that.getView().byId("cb1").setValueState("None");
                that.getView().byId("cb2").setValueState("None");

                if (isSelected == false && oSelButton == "cb1") {
                    this.getView().getModel("oGlobalModel").setProperty("/DicsAction", false);
                    that.getView().byId("pDisAction").setVisible(false);
                    that.getView().byId("lcssid").setRequired(false);

                }
                if (isSelected == false && oSelButton == "cb2") {
                    this.getView().getModel("oGlobalModel").setProperty("/AdminAction", false);
                    that.getView().byId("pAdAction").setVisible(false);

                }
                // if (isSelected == false && oSelButton == "cb3") {

                //     that.getView().byId("pAdtAction").setVisible(false);
                //     that.getView().byId("iadminia").setValue("");
                // }
                if (isSelected == true && oSelButton == "cb1") {

                    that.getView().byId("pDisAction").setVisible(true);
                    that.getView().byId("lcssid").setRequired(true);

                    // for Submit btn visibility

                    this.getView().getModel("oGlobalModel").setProperty("/DicsAction", true);
                }
                else if (isSelected == true && (oSelButton == "cb2")) {
                    that.getView().byId("pAdAction").setVisible(true);
                    this.getView().getModel("oGlobalModel").setProperty("/AdminAction", true);


                    if (that.getView().byId("pDisAction").getVisible() === true) {
                        that.getView().byId("lcssid").setRequired(true);
                    }
                    else {
                        that.getView().byId("lcssid").setRequired(false);
                    }

                }
                // else if (isSelected == true && (oSelButton == "cb3")) {
                //     that.getView().byId("pAdtAction").setVisible(true);
                //     that.getView().byId("iadminia").setValue("Termination");
                // }

                // if (isSelected == true && oth2 == true && oth3 == true) {
                //     sap.m.MessageBox.show("Admin Action Suspension and Admin Action Termination cannont be chosen together", {
                //         icon: sap.m.MessageBox.Icon.Warning,
                //         title: "Information"
                //     });

                //     that.getView().byId("cb2").setSelected(false);
                //     that.getView().byId("pAdAction").setVisible(false);
                //     // that.getView().byId("cb3").setSelected(false);
                //     that.getView().byId("pAdtAction").setVisible(false);
                //     that.getView().byId("iadminia").setValue("");
                //     return 0;

                // }


            },

            onValueHelpZone: function (oEvent) {

                this.oValueHelpModel = this.getOwnerComponent().getModel();

                this._oValueHelpDialogZone = sap.ui.xmlfragment("EmpFrag",
                    "masterdmcell.Fragment.ZoneValueHelpEIF",
                    this
                );
                if (this._oValueHelpDialogZone) {
                    this.getView().addDependent(this._oValueHelpDialogZone);
                }

                this.EmpInput = oEvent.getSource();
                var spath = oEvent.getSource().getParent().sId;
                var yArray = spath.split("-")
                var index = yArray[yArray.length - 1];

                rowContextPathz = index
                if (this._oValueHelpDialogZone) {
                    this._oValueHelpDialogZone.open();
                }
            },
            onConfirmZone: function (oEvent, index, zone, zoneTxt) {

                var oModel = that.getView().getModel("EIFData");

                //UAT changes
                if ((zone !== undefined || zone !== "") && (zoneTxt !== undefined || zoneTxt !== "")) {
                    // oModel.oData.ITEMS.results[index].DiscMiscZone = zone;
                    // oModel.oData.ITEMS.results[index].DiscMiscZoneText = zoneTxt;
                    oModel.oData.ITEMS.results[iTableRowIndex].DiscMiscZone = zone;
                    oModel.oData.ITEMS.results[iTableRowIndex].DiscMiscZoneText = zoneTxt;
                }
                //-------
                else {

                    // oModel.oData.ITEMS.results[index].DiscMiscZone = oEvent.getSource().getBindingContext().getProperty("Zzone");
                    // oModel.oData.ITEMS.results[index].DiscMiscZoneText = oEvent.getSource().getBindingContext().getProperty("ZzoneText");
                    oModel.oData.ITEMS.results[iTableRowIndex].DiscMiscZone = oEvent.getSource().getBindingContext().getProperty("Zzone");
                    oModel.oData.ITEMS.results[iTableRowIndex].DiscMiscZoneText = oEvent.getSource().getBindingContext().getProperty("ZzoneText");
                }
                var oBinding = that.getView().byId("tActiontable").getBinding("items");
                oModel.refresh();
                oModel.updateBindings();

                that.getView().byId("tActiontable").getItems().forEach(function (item, i) {
                    item.getCells().forEach(function (cell, j) {
                        if (that.getView().byId(cell.sId) !== undefined) {
                            if (that.getView().byId(cell.sId).sId.includes('iCol2')) {
                                if (cell.getValue().trim() !== "" && cell.getValue().trim() !== "00000000") {
                                    that.fnOnSetValueState((cell.sId), "", "", "i");
                                    return;
                                }
                            }
                        }
                    });
                });



                // this.getView().byId("iadzone").setValue(oEvent.getSource().getBindingContext().getProperty("Zzone"));
                if (this._oValueHelpDialogZone) {
                    this._oValueHelpDialogZone.destroy();
                }
            },
            fnCancelZone: function () {
                if (this._oValueHelpDialogZone) {
                    this._oValueHelpDialogZone.destroy();
                }
            },
            // onSearch function for F4
            onSearchZone: function (oEvent) {
                var sValue = oEvent.getSource().getValue();
                var sValue1 = sap.ui.core.Fragment.byId("EmpFrag", "idSrchPf").getValue()
                var sValue2 = sap.ui.core.Fragment.byId("EmpFrag", "idSPf").getValue()

                var multipleFilter =
                    new sap.ui.model.Filter([
                        new sap.ui.model.Filter("Zzone", sap.ui.model.FilterOperator.Contains, sValue1),
                        new sap.ui.model.Filter("ZzoneText", sap.ui.model.FilterOperator.Contains, sValue2),
                    ],
                        false);

                sap.ui.core.Fragment.byId("EmpFrag", "idtable").getBinding("items").filter([multipleFilter]);

            },
            _filterTable: function (oFilter) {
                var oValueHelpDialog = this._oValueHelpDialogZone;

                oValueHelpDialog.getTableAsync().then(function (oTable) {
                    if (oTable.bindRows) {
                        oTable.getBinding("rows").filter(oFilter);
                    }

                    if (oTable.bindItems) {
                        oTable.getBinding("items").filter(oFilter);
                    }
                    oValueHelpDialog.update();
                });
            },

            //Branch f4

            // onValueHelpBranch: function (oEvent) {

            //     this.oValueHelpModel = this.getOwnerComponent().getModel();
            //     this._oValueHelpDialogBranch = sap.ui.xmlfragment("EmpFrag1",
            //         "zdmcell.Fragment.BranchValueHelpEIF",
            //         this
            //     );
            //     this.getView().addDependent(this._oValueHelpDialogBranch);
            //     this.EmpInput = oEvent.getSource();

            //     // rowContextPathb = oEvent.getSource().getId();
            //     var spath = oEvent.getSource().getParent().sId;
            //     var yArray = spath.split("-")
            //     var index = yArray[yArray.length - 1];
            //     rowContextPathb = index;
            //     if (this._oValueHelpDialogBranch) {
            //         this._oValueHelpDialogBranch.open();
            //     }
            // },
            onValueHelpBranch: function (oEvent) {
                iTableRowIndex = oEvent.getSource().oPropagatedProperties.oBindingContexts.EIFData.sPath.split("/")[3];
                that.fngetValueHelpBranchData();
            },

            //If user insert a branch manually in disciplinary action... (03.08.23)
            onInsertBCode: function (oEvent) {


                iTableRowIndex = oEvent.getSource().oPropagatedProperties.oBindingContexts.EIFData.sPath.split("/")[3];
                if (oEvent.getSource().getValue()) {
                    var vBCode = oEvent.getSource().getValue();
                } else {
                    vBCode = "";
                }
                that.fngetValueHelpBranchData(vBCode);
            },

            // Misconduct branch f4 help
            fngetValueHelpBranchData: function (vBCode) {

                sap.ui.core.BusyIndicator.show(0);
                if (vBCode === undefined) {
                    vBCode = "";
                }
                var versionModelUrl = "/sap/opu/odata/SAP/ZDM_GW_EIF_FORM_SRV";
                var oModel = new sap.ui.model.odata.ODataModel(versionModelUrl, true, "", "");
                var param = "/BRANCHSet?$filter=Pfid eq '" + sPernr + "' and ZBRANCH eq '" + vBCode + "'";
                oModel.read(param, null, null, true, succ, fail);

                function succ(oData) {
                    sap.ui.core.BusyIndicator.hide();

                    var BranchFilMdl = new sap.ui.model.json.JSONModel(oData.results);
                    BranchFilMdl.setDefaultBindingMode("TwoWay");
                    that.getView().setModel(BranchFilMdl, "BranchFilMdl");
                    that.fnOpenf4Branch();

                }
                function fail(oError) {
                    sap.ui.core.BusyIndicator.hide(0);
                    if (JSON.parse(oError.responseText).error.innererror.errordetails.length > 0) {
                        sMsg = JSON.parse(oError.responseText).error.innererror.errordetails[0].message;
                    } else {
                        var sMsg = $(oError.responseText).find('message').first().text();
                    }
                    sap.m.MessageBox.error(sMsg);
                }
            },

            fnOpenf4Branch: function () {

                this.oValueHelpModel = this.getOwnerComponent().getModel();
                this._oValueHelpDialogBranch = sap.ui.xmlfragment("EmpFrag1",
                    "masterdmcell.Fragment.BranchValueHelp",
                    this
                );
                this.getView().addDependent(this._oValueHelpDialogBranch);
                // this.EmpInput = oEvent.getSource();

                // rowContextPathb = oEvent.getSource().getId();
                this._oValueHelpDialogBranch.open();
            },

            onConfirmBranch: function (oEvent) {

                var oModel = that.getView().getModel("EIFData");
                var sPath = oEvent.getSource().getBindingContext("BranchFilMdl").sPath;
                var sPathlen = oEvent.getSource().getBindingContext("BranchFilMdl").sPath.length;
                var index = oEvent.getSource().getBindingContext("BranchFilMdl").sPath.substring(1, sPathlen)


                // oModel.oData.ITEMS.results[index].DiscMiscBrnch = that.getView().getModel("BranchFilMdl").getData()[index].ZBRANCH;
                // oModel.oData.ITEMS.results[index].DiscMiscBrnchText = that.getView().getModel("BranchFilMdl").getData()[index].ZBRANCH_TEXT;
                // oModel.oData.ITEMS.results[index].DiscMiscZone = that.getView().getModel("BranchFilMdl").getData()[index].ZBZONE;
                // oModel.oData.ITEMS.results[index].DiscMiscZoneText = that.getView().getModel("BranchFilMdl").getData()[index].ZoneText;
                // oModel.oData.ITEMS.results[index].FromMiscDate = that.getView().getModel("BranchFilMdl").getData()[index].FromDate;
                // oModel.oData.ITEMS.results[index].ToMiscDate = that.getView().getModel("BranchFilMdl").getData()[index].ToDate;
                // oModel.oData.ITEMS.results[rowContextPathb].DiscMiscBrnch = oEvent.getSource().getBindingContext().getProperty("ZBRANCH");
                // oModel.oData.ITEMS.results[rowContextPathb].DiscMiscBrnchText = oEvent.getSource().getBindingContext().getProperty("ZBRANCH_TEXT");
                // oModel.oData.ITEMS.results[rowContextPathb].DiscMiscZone = oEvent.getSource().getBindingContext().getProperty("ZBZONE");
                // oModel.oData.ITEMS.results[rowContextPathb].DiscMiscZoneText = oEvent.getSource().getBindingContext().getProperty("ZoneText");
                // oModel.oData.ITEMS.results[rowContextPathb].FromMiscDate = oEvent.getSource().getBindingContext().getProperty("FromDate");
                // oModel.oData.ITEMS.results[rowContextPathb].ToMiscDate = oEvent.getSource().getBindingContext().getProperty("ToDate");

                oModel.oData.ITEMS.results[iTableRowIndex].DiscMiscBrnch = that.getView().getModel("BranchFilMdl").getData()[index].ZBRANCH;
                oModel.oData.ITEMS.results[iTableRowIndex].DiscMiscBrnchText = that.getView().getModel("BranchFilMdl").getData()[index].ZBRANCH_TEXT;
                oModel.oData.ITEMS.results[iTableRowIndex].DiscMiscZone = that.getView().getModel("BranchFilMdl").getData()[index].ZBZONE;
                oModel.oData.ITEMS.results[iTableRowIndex].DiscMiscZoneText = that.getView().getModel("BranchFilMdl").getData()[index].ZoneText;
                oModel.oData.ITEMS.results[iTableRowIndex].FromMiscDate = that.getView().getModel("BranchFilMdl").getData()[index].FromDate;
                oModel.oData.ITEMS.results[iTableRowIndex].ToMiscDate = that.getView().getModel("BranchFilMdl").getData()[index].ToDate;

                var oBinding = that.getView().byId("tActiontable").getBinding("items");
                oModel.refresh();
                oModel.updateBindings();
                that.getView().byId("tActiontable").getItems().forEach(function (item, i) {
                    item.getCells().forEach(function (cell, j) {
                        if (that.getView().byId(cell.sId) !== undefined) {
                            if (that.getView().byId(cell.sId).sId.includes('iCol1')) {
                                if (cell.getValue().trim() !== "") {
                                    that.fnOnSetValueState((cell.sId), "", "", "i");
                                    return;
                                }
                            }
                        }
                    });
                });
                if (this._oValueHelpDialogBranch) {
                    this._oValueHelpDialogBranch.destroy();
                }
                // that.onConfirmZone(oEvent, index, oModel.oData.ITEMS.results[index].DiscMiscZone, oModel.oData.ITEMS.results[index].DiscMiscZoneText);
                that.onConfirmZone(oEvent, index, oModel.oData.ITEMS.results[iTableRowIndex].DiscMiscZone, oModel.oData.ITEMS.results[iTableRowIndex].DiscMiscZoneText);

            },
            fnCancelBranch: function () {
                if (this._oValueHelpDialogBranch) {
                    this._oValueHelpDialogBranch.destroy();
                }
            },
            // onSearch function for F4
            onSearchBranch: function (oEvent) {
                var sValue = oEvent.getSource().getValue();
                var sValue1 = sap.ui.core.Fragment.byId("EmpFrag1", "idSrchPf").getValue()
                var sValue2 = sap.ui.core.Fragment.byId("EmpFrag1", "idSPf").getValue()


                var multipleFilter =
                    new sap.ui.model.Filter([
                        new sap.ui.model.Filter("ZBRANCH", sap.ui.model.FilterOperator.Contains, sValue1),
                        new sap.ui.model.Filter("ZBRANCH_TEXT", sap.ui.model.FilterOperator.Contains, sValue2),
                    ],
                        false);

                sap.ui.core.Fragment.byId("EmpFrag1", "idtable").getBinding("items").filter([multipleFilter]);



            },
            _filterTable: function (oFilter) {
                var oValueHelpDialog = this._oValueHelpDialogZone;

                oValueHelpDialog.getTableAsync().then(function (oTable) {
                    if (oTable.bindRows) {
                        oTable.getBinding("rows").filter(oFilter);
                    }

                    if (oTable.bindItems) {
                        oTable.getBinding("items").filter(oFilter);
                    }
                    oValueHelpDialog.update();
                });
            },

            //Row validation displinary action

            fnCheckMandSch1: function () {
                var errFlag = 0;
                that.getView().byId("tActiontable").getItems().forEach(function (item, i) {
                    item.getCells().forEach(function (cell, j) {
                        if (that.getView().byId("iCol1").getEnabled() == false &&
                            that.getView().byId("iCol2").getEnabled() == false &&
                            that.getView().byId("dCol3").getEnabled() == false &&
                            // that.getView().byId("dCol4").getEnabled() == false &&
                            that.getView().byId("sCol5").getEnabled() == false) {

                            //do not check
                        } else if (cell.sId.includes("dCol4")) {
                            //do not check
                        } else {
                            if (typeof cell.getEnabled === 'function') {
                                if (typeof cell.getValue === 'function' && cell.getEnabled() == true) {
                                    if (cell.getValue().trim() === "" || cell.getValue().trim() === "00000000") {
                                        that.fnOnSetValueState(cell.sId, "e", "", "i");
                                        errFlag = 1;
                                    }
                                    else if (cell.getValueState() == "Error") {
                                        var text = cell.getValueStateText();
                                        that.fnOnSetValueState(cell.sId, "e", text, "i");
                                        errFlag = 1;
                                    }
                                    else {
                                        that.fnOnSetValueState(cell.sId, "", "", "i");
                                    }
                                }
                                else if (typeof cell.getDateValue === 'function' && cell.getEnabled() == true) {
                                    if (cell.getDateValue() === null) {
                                        that.fnOnSetValueState(cell.sId, "e", "", "d");
                                        errFlag = 1;
                                    }
                                    else {
                                        that.fnOnSetValueState(cell.sId, "", "", "d");
                                    }
                                }
                                else if (typeof cell.getSelectedKey === 'function' && cell.getEnabled() == true) {
                                    if (cell.getSelectedKey() === null || cell.getSelectedKey() === "") {
                                        that.fnOnSetValueState(cell.sId, "e", "", "i");
                                        errFlag = 1;
                                    }
                                    else {
                                        that.fnOnSetValueState(cell.sId, "", "", "i");
                                    }
                                }
                            }
                        }
                    })
                })
                return errFlag;
            },

            fnOnSetValueState: function (id, valueState, stateText, controlType) {

                if (valueState == "") {
                    valueState = "None"
                    stateText = "";
                }
                else {
                    valueState = "Error";
                }
                switch (controlType) {
                    case 'i':
                    case 'd':
                        that.getView().byId(id).setValueState(valueState);
                        that.getView().byId(id).setValueStateText(stateText);
                        // that.getView().byId(id).setTooltip(stateText);
                        break;
                }
            },

            fnAddRow: function (oEvent) {
                var oModSch = '/ITEMS/results/';
                var coreModel = that.getView().getModel("EIFData");
                var oModelData = that.getView().getModel("EIFData").getProperty(oModSch);
                var len = oModelData.length;
                var lineno = len + 1;

                if (lineno > 5)
                    return;

                oModelData.push({
                    DiscMiscBrnch: '',
                    DiscMiscZone: '',
                    SeqNo: lineno,
                    Pfid: pfid,
                    MiscCadre: '',
                    ToMiscDate: null,
                    FromMiscDate: null,

                });
                var oBinding = that.getView().byId("tActiontable").getBinding("items");
                coreModel.refresh();
                coreModel.updateBindings();

            },

            fnDelRow: function (oEvent) {
                var oModSch = '/ITEMS/results/';
                var coreModel = that.getView().getModel("EIFData");
                var oModel = that.getView().getModel("EIFData");//.getProperty(oModSch);  
                var length = oModel.oData.ITEMS.results.length;
                var lineno = length + 1;
                var id = oEvent.getSource().getId();
                var sPath1 = oEvent.getSource().oPropagatedProperties.oBindingContexts.EIFData.sPath;
                var Id = sPath1.split("/");
                var Id1 = Id[1];
                var index = Number(Id[3]);

                if (index == 0 && oModel.oData.ITEMS.results.length == 1) {
                    oModel.oData.ITEMS.results[index].DiscMiscBrnch = '';
                    oModel.oData.ITEMS.results[index].DiscMiscZone = '';
                    oModel.oData.ITEMS.results[index].SeqNo = 1;
                    oModel.oData.ITEMS.results[index].Pfid = pfid;
                    oModel.oData.ITEMS.results[index].MiscCadre = "";
                    oModel.oData.ITEMS.results[index].ToMiscDate = null;
                    oModel.oData.ITEMS.results[index].FromMiscDate = null;
                }
                else {
                    for (var i = index; i < length; i++) {
                        if (i != length - 1) {
                            oModel.oData.ITEMS.results[i] = oModel.oData.ITEMS.results[i + 1]
                        }
                    }

                    if (index == length - 1)
                        oModel.oData.ITEMS.results.splice(index, 1)
                    else
                        oModel.oData.ITEMS.results.splice(length - 1, 1);

                    for (var i = 0; i < oModel.oData.ITEMS.results.length; i++) {
                        oModel.oData.ITEMS.results[i].SeqNo = i + 1;
                    }
                }

                coreModel.refresh();
                coreModel.updateBindings();

            },

            // valuehelpzone1 & valuehelpbranch1

            fngetValueHelpBranchData1: function () {
                var zoneval = that.getView().byId("iadzone").getValue();
                var versionModelUrl = "/sap/opu/odata/SAP/ZDM_GW_EIF_FORM_SRV";
                var oModel = new sap.ui.model.odata.ODataModel(versionModelUrl, true, "", "");
                var param = "/BRANCHSet?$filter=ZBZONE eq '" + zoneval + "'";
                oModel.read(param, null, null, true, succ, fail);

                function succ(oData) {
                    sap.ui.core.BusyIndicator.hide();
                    var BranchFilMdl = new sap.ui.model.json.JSONModel(oData.results);
                    BranchFilMdl.setDefaultBindingMode("TwoWay");
                    that.getView().setModel(BranchFilMdl, "BranchFilMdl");
                    that.fnOpenf4Branch1();

                }
                function fail(oError) {
                    sap.ui.core.BusyIndicator.hide(0);
                    if (JSON.parse(oError.responseText).error.innererror.errordetails.length > 0) {
                        sMsg = JSON.parse(oError.responseText).error.innererror.errordetails[0].message;
                    } else {
                        var sMsg = $(oError.responseText).find('message').first().text();
                    }
                    sap.m.MessageBox.error(sMsg);
                }
            },

            fngetValueHelpZoneData: function () {
                var Branval = that.getView().byId("iadBranch").getValue();
                that.getView().getModel().read("/ZONESet?$filter=ZBBRANCH eq '" + Branval + "'", { // ,SeqNo=''

                    success: function (oData, response) {
                        sap.ui.core.BusyIndicator.hide();
                        var ZoneFilMdl = new sap.ui.model.json.JSONModel(oData.results);
                        ZoneFilMdl.setDefaultBindingMode("TwoWay");
                        that.getView().setModel(ZoneFilMdl, "ZoneFilMdl");
                        that.fnOpenf4Zone();

                    }.bind(this),
                    // error: function (oError, response) {
                    //     sap.ui.core.BusyIndicator.hide(0);
                    //     if (JSON.parse(oError.responseText).error.innererror.errordetails.length > 0) {
                    //         sMsg = JSON.parse(oError.responseText).error.innererror.errordetails[0].message;
                    //     } else {
                    //         var sMsg = $(oError.responseText).find('message').first().text();
                    //     }
                    //     sap.m.MessageBox.error(sMsg);
                    // }.bind(this)
                    error: (that._fBackEndInvocationError)
                });

            },
            fnOpenf4Branch1: function () {

                this.oValueHelpModel = this.getOwnerComponent().getModel();
                this._oValueHelpDialogBranch = sap.ui.xmlfragment("EmpFrag1",
                    "masterdmcell.Fragment.BranchVhelpFormEIF",
                    this
                );
                this.getView().addDependent(this._oValueHelpDialogBranch);
                // this.EmpInput = oEvent.getSource();

                // rowContextPathb = oEvent.getSource().getId();
                this._oValueHelpDialogBranch.open();
            },
            fnOpenf4Zone: function () {
                this.oValueHelpModel = this.getOwnerComponent().getModel();

                this._oValueHelpDialogZone = sap.ui.xmlfragment("EmpFrag",
                    "masterdmcell.Fragment.ZoneVhelpFormEIF",
                    this
                );
                this.getView().addDependent(this._oValueHelpDialogZone);
                // this.EmpInput = oEvent.getSource();
                this._oValueHelpDialogZone.open();
            },
            onValueHelpZone1: function (oEvent) {
                that.fngetValueHelpZoneData();

            },
            onConfirmZone1: function (oEvent) {

                var oModel = that.getView().getModel("EIFData");
                var sPath = oEvent.getSource().getBindingContext("ZoneFilMdl").sPath;
                var sPathlen = oEvent.getSource().getBindingContext("ZoneFilMdl").sPath.length;
                var index = oEvent.getSource().getBindingContext("ZoneFilMdl").sPath.substring(1, sPathlen)
                oModel.oData.SuspZone = that.getView().getModel("ZoneFilMdl").getData()[index].Zzone;
                oModel.oData.SuspZoneText = that.getView().getModel("ZoneFilMdl").getData()[index].ZzoneText;
                // oModel.oData.SuspZone = oEvent.getSource().getBindingContext().getProperty("Zzone");
                // oModel.oData.SuspZoneText = oEvent.getSource().getBindingContext().getProperty("ZzoneText");
                oModel.refresh();
                oModel.updateBindings();
                this.getView().byId("iadzone").setValueState("None");
                if (this._oValueHelpDialogZone) {
                    this._oValueHelpDialogZone.destroy();
                }
            },
            fnCancelZone1: function () {
                if (this._oValueHelpDialogZone) {
                    this._oValueHelpDialogZone.destroy();
                }
            },
            // onSearch function for F4
            onSearchZone1: function (oEvent) {
                var sValue = oEvent.getSource().getValue();
                var sValue1 = sap.ui.core.Fragment.byId("EmpFrag", "idSrchPf").getValue()
                var sValue2 = sap.ui.core.Fragment.byId("EmpFrag", "idSPf").getValue()
                var Branval = that.getView().byId("iadBranch").getValue();
                var multipleFilter =
                    new sap.ui.model.Filter([
                        // new sap.ui.model.Filter("ZBBRANCH", sap.ui.model.FilterOperator.EQ, Branval),
                        new sap.ui.model.Filter("Zzone", sap.ui.model.FilterOperator.Contains, sValue1),
                        new sap.ui.model.Filter("ZzoneText", sap.ui.model.FilterOperator.Contains, sValue2),
                    ],
                        false);

                if (sValue1 && sValue2) {

                    var multipleFilter =
                        new sap.ui.model.Filter([
                            // new sap.ui.model.Filter("ZBBRANCH", sap.ui.model.FilterOperator.EQ, Branval),
                            new sap.ui.model.Filter("Zzone", sap.ui.model.FilterOperator.Contains, sValue1),
                            new sap.ui.model.Filter("ZzoneText", sap.ui.model.FilterOperator.Contains, sValue2),
                        ],
                            false);
                } else if (sValue1) {

                    var multipleFilter =
                        new sap.ui.model.Filter([
                            // new sap.ui.model.Filter("ZBBRANCH", sap.ui.model.FilterOperator.EQ, Branval),
                            new sap.ui.model.Filter("Zzone", sap.ui.model.FilterOperator.Contains, sValue1),
                            // new sap.ui.model.Filter("ZzoneText", sap.ui.model.FilterOperator.Contains, sValue2),
                        ],
                            false);
                } else if (sValue2) {

                    var multipleFilter =
                        new sap.ui.model.Filter([
                            // new sap.ui.model.Filter("ZBBRANCH", sap.ui.model.FilterOperator.EQ, Branval),
                            // new sap.ui.model.Filter("Zzone", sap.ui.model.FilterOperator.Contains, sValue1),
                            new sap.ui.model.Filter("ZzoneText", sap.ui.model.FilterOperator.Contains, sValue2),
                        ],
                            false);
                } else if (Branval) {

                    var multipleFilter =
                        new sap.ui.model.Filter([
                            new sap.ui.model.Filter("ZBBRANCH", sap.ui.model.FilterOperator.EQ, Branval),
                            // new sap.ui.model.Filter("Zzone", sap.ui.model.FilterOperator.Contains, sValue1),
                            // new sap.ui.model.Filter("ZzoneText", sap.ui.model.FilterOperator.Contains, sValue2),
                        ],
                            false);
                } else {

                }
                sap.ui.core.Fragment.byId("EmpFrag", "idtable").getBinding("items").filter([multipleFilter]);

                // var jModel = 
                // var sData = SubModel.getJSON();
                // jModel.setJSON(sData);

            },

            //Branch f4

            onValueHelpBranch1: function (oEvent) {
                that.fngetValueHelpBranchData1();
            },
            onConfirmBranch1: function (oEvent) {

                var oModel = that.getView().getModel("EIFData");
                var sPath = oEvent.getSource().getBindingContext("BranchFilMdl").sPath;
                var sPathlen = oEvent.getSource().getBindingContext("BranchFilMdl").sPath.length;
                var index = oEvent.getSource().getBindingContext("BranchFilMdl").sPath.substring(1, sPathlen)
                oModel.oData.SuspBranch = that.getView().getModel("BranchFilMdl").getData()[index].ZBRANCH;
                oModel.oData.SuspBranchText = that.getView().getModel("BranchFilMdl").getData()[index].ZBRANCH_TEXT;

                oModel.oData.SuspZone = that.getView().getModel("BranchFilMdl").getData()[index].ZBZONE;
                oModel.oData.SuspZoneText = that.getView().getModel("BranchFilMdl").getData()[index].ZoneText;


                // oModel.oData.SuspBranch = oEvent.getSource().getBindingContext().getProperty("ZBRANCH");
                // oModel.oData.SuspBranchText = oEvent.getSource().getBindingContext().getProperty("ZBRANCH_TEXT");
                oModel.refresh();
                oModel.updateBindings();
                this.getView().byId("iadBranch").setValueState("None");
                if (this._oValueHelpDialogBranch) {
                    this._oValueHelpDialogBranch.destroy();
                }
            },
            fnCancelBranch1: function () {
                if (this._oValueHelpDialogBranch) {
                    this._oValueHelpDialogBranch.destroy();
                }
            },
            // onSearch function for F4
            onSearchBranch1: function (oEvent) {
                var sValue = oEvent.getSource().getValue();
                var sValue1 = sap.ui.core.Fragment.byId("EmpFrag1", "idSrchPf").getValue()
                var sValue2 = sap.ui.core.Fragment.byId("EmpFrag1", "idSPf").getValue()
                var zoneval = that.getView().byId("iadzone").getValue();

                if (sValue1 && sValue2) {
                    var multipleFilter =
                        new sap.ui.model.Filter([
                            // new sap.ui.model.Filter("ZBZONE", sap.ui.model.FilterOperator.EQ, zoneval),
                            new sap.ui.model.Filter("ZBRANCH", sap.ui.model.FilterOperator.Contains, sValue1),
                            new sap.ui.model.Filter("ZBRANCH_TEXT", sap.ui.model.FilterOperator.Contains, sValue2)
                        ],
                            true);
                } else if (sValue1) {
                    var multipleFilter =
                        new sap.ui.model.Filter([
                            // new sap.ui.model.Filter("ZBZONE", sap.ui.model.FilterOperator.EQ, zoneval),
                            new sap.ui.model.Filter("ZBRANCH", sap.ui.model.FilterOperator.Contains, sValue1),
                            //new sap.ui.model.Filter("ZBRANCH_TEXT", sap.ui.model.FilterOperator.Contains, sValue2)
                        ],
                            false);
                } else if (sValue2) {
                    var multipleFilter =
                        new sap.ui.model.Filter([
                            // new sap.ui.model.Filter("ZBZONE", sap.ui.model.FilterOperator.EQ, zoneval),
                            // new sap.ui.model.Filter("ZBRANCH", sap.ui.model.FilterOperator.Contains, sValue1),
                            new sap.ui.model.Filter("ZBRANCH_TEXT", sap.ui.model.FilterOperator.Contains, sValue2)
                        ],
                            false);
                } else if (zoneval) {
                    var multipleFilter =
                        new sap.ui.model.Filter([
                            new sap.ui.model.Filter("ZBZONE", sap.ui.model.FilterOperator.EQ, zoneval),
                            // new sap.ui.model.Filter("ZBRANCH", sap.ui.model.FilterOperator.Contains, sValue1),
                            // new sap.ui.model.Filter("ZBRANCH_TEXT", sap.ui.model.FilterOperator.Contains, sValue2)
                        ],
                            false);
                } else {

                }
                if (multipleFilter) {
                    sap.ui.core.Fragment.byId("EmpFrag1", "idtable").getBinding("items").filter([multipleFilter]);
                } else {
                    var multipleFilter =
                        new sap.ui.model.Filter([
                            //new sap.ui.model.Filter("ZBZONE", sap.ui.model.FilterOperator.EQ, zoneval),
                            new sap.ui.model.Filter("ZBRANCH", sap.ui.model.FilterOperator.Contains, sValue1),
                            new sap.ui.model.Filter("ZBRANCH_TEXT", sap.ui.model.FilterOperator.Contains, sValue2)
                        ],
                            false);
                    sap.ui.core.Fragment.byId("EmpFrag1", "idtable").getBinding("items").filter([multipleFilter]);
                }

            },



            //change state of date
            fnDateState: function (oEvent) {
                var dateValue = that.getView().byId(oEvent.getSource().getId()).getDateValue();

                if (dateValue != null && dateValue != "") {
                    that.getView().byId(oEvent.getSource().getId()).setValueState("None");
                }

            },

            // fn date future date check

            fnCheckFutDateAll: function (oEvent) {

                that.getView().byId("idDeceasedDate").setValueState("None");

                var idate = oEvent.getParameter("newValue");
                var today = new Date().getTime(),
                    idate = idate.split(".");

                idate = new Date(idate[2], idate[1] - 1, idate[0]).getTime();
                var returndate = (today - idate) < 0;
                if (returndate == true) {
                    sap.m.MessageBox.show("Future Date can not be entered", {
                        icon: sap.m.MessageBox.Icon.ERROR,
                        title: "Error"
                    });
                    that.getView().byId(oEvent.getSource().getId()).setValue();
                } else {
                    var dateValue = that.getView().byId(oEvent.getSource().getId()).getDateValue();

                    if (dateValue != null && dateValue != "") {
                        that.getView().byId(oEvent.getSource().getId()).setValueState("None");
                    }

                }
            },
            fnCheckFutDate: function (oEvent) {



                var Idq = oEvent.mParameters.id;
                var Id, Id1;
                if (Idq.includes('dCol3')) {
                    Id = oEvent.mParameters.id;
                    Id1 = Id.replace('dCol3', 'dCol4');

                    var sDate = oEvent.getSource().getDateValue();
                    if (sDate !== null && sDate !== "") {
                        that.getView().byId(Id1).setMinDate(new Date(sDate.getFullYear(), sDate.getMonth(), sDate.getDate()));
                    }
                }
                if (Idq.includes('dCol4')) {
                    Id = Idq.replace('dCol4', 'dCol3');
                    Id1 = oEvent.mParameters.id;

                }


                var idate = oEvent.getParameter("newValue");
                var today = new Date().getTime(),
                    idate = idate.split(".");

                idate = new Date(idate[2], idate[1] - 1, idate[0]).getTime();
                var returndate = (today - idate) < 0;
                if (returndate == true) {
                    sap.m.MessageBox.show("Future Date can not be entered", {
                        icon: sap.m.MessageBox.Icon.ERROR,
                        title: "Error"
                    });
                    // return 0;
                    that.getView().byId(oEvent.getSource().getId()).setValue();
                } else if (returndate == false) {
                    that.getView().byId(oEvent.getSource().getId()).setValueState("None");
                }

                var fromDate, toDate;
                if (that.getView().byId(Id).getDateValue() != null && that.getView().byId(Id).getDateValue() != "") {
                    if (Id.includes('dCol3')) {

                        fromDate = that.getView().byId(Id).getDateValue();

                    } else if (Id.includes('dCol4')) {
                        toDate = that.getView().byId(Id).getDateValue();
                    }
                }
                if (that.getView().byId(Id1).getDateValue() != null && that.getView().byId(Id1).getDateValue() != "") {
                    if (Id1.includes('dCol3')) {
                        fromDate = that.getView().byId(Id1).getDateValue();
                    } else if (Id1.includes('dCol4')) {
                        toDate = that.getView().byId(Id1).getDateValue();
                    }
                }
                if (fromDate != null && toDate != null) {
                    var returndate = (toDate.getTime() - fromDate.getTime()) < 0;
                    if (returndate == true) {
                        sap.m.MessageBox.show("From Date can not be greater than to Date", {
                            icon: sap.m.MessageBox.Icon.ERROR,
                            title: "Error"
                        });
                        // return 0;
                        that.getView().byId(Id).setValue();
                        that.getView().byId(Id1).setValue();


                    } else { }
                }

            },
            //change state for input fields
            fnChangeStateI: function (oEvent) {
                var iAct = that.getView().byId(oEvent.getSource().getId()).getValue();

                if (iAct != null && iAct != "") {
                    that.getView().byId(oEvent.getSource().getId()).setValueState("None");
                }
            },

            // case f4

            onValueHelpCase: function (oEvent) {

                this.oValueHelpModel = this.getOwnerComponent().getModel();
                this._oValueHelpDialogCase = sap.ui.xmlfragment("EmpFrag2",
                    "masterdmcell.Fragment.CaseValueHelpEIF",
                    this
                );
                this.getView().addDependent(this._oValueHelpDialogCase);
                this.EmpInput = oEvent.getSource();

                // rowContextPathb = oEvent.getSource().getId();
                var spath = oEvent.getSource().getParent().sId;
                this._oValueHelpDialogCase.open();

                //----------UAT change-----

                //filter based on PFID
                var sValue = this.getView().byId("ipfd").getValue();
                var multipleFilter =
                    new sap.ui.model.Filter([
                        new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, sValue),
                    ],
                        true);

                sap.ui.core.Fragment.byId("EmpFrag2", "idtable").getBinding("items").filter([multipleFilter]);



            },
            onConfirmCase: function (oEvent) {

                var oModel = that.getView().getModel("EIFData");

                this.getView().byId("icid").setValue(oEvent.getSource().getBindingContext().getProperty("CASE_ID"));
                this.getView().byId("icid").setValueState("None");
                this._oValueHelpDialogCase.destroy();
            },
            fnCancelCase: function () {
                this._oValueHelpDialogCase.destroy();
            },
            // onSearch function for F4
            onSearchCase1: function (oEvent) {
                var sValue = oEvent.getSource().getValue();
                var multipleFilter =
                    new sap.ui.model.Filter([
                        new sap.ui.model.Filter("CASE_CAT", sap.ui.model.FilterOperator.Contains, sValue),
                    ],
                        false);

                sap.ui.core.Fragment.byId("EmpFrag2", "idtable").getBinding("items").filter([multipleFilter]);


            },

            onSearchCase: function (oEvent) {
                var sValue = oEvent.getSource().getValue();
                var multipleFilter =
                    new sap.ui.model.Filter([
                        new sap.ui.model.Filter("CASE_ID", sap.ui.model.FilterOperator.Contains, sValue),
                    ],
                        false);

                sap.ui.core.Fragment.byId("EmpFrag2", "idtable").getBinding("items").filter([multipleFilter]);

            },

            /////////////////////Attachments///////////////////////////////////////////////

            //---UAT3-------28/11--------
            AttLinkPress: function (oEvent) {
                var obj = oEvent.getSource().getBindingContext("AttachModel").getObject();
                window.open(obj.Uri);

            },

            AttDeletePress: function (oEvent) {

                var attData = { results: [] };

                for (var i = 0; i < AttachModel.oData.length; i++) {

                    if (AttachModel.oData[i].FileName == oEvent.getSource().getParent().getCells()[2].getText()) {
                        AttachModel.oData[i].Flag = "D"
                        attData.results.push(AttachModel.oData[i]);
                        AttachModel.oData.splice(i, 1);

                    }

                }
                AttachModel.refresh();
                AttachModel.updateBindings();

                // create call to Delete Att File 

                var oServiceModel = this.getView().getModel();
                if (attData.results.length > 0) {
                    var obj = attData.results[0];

                    this.slug = obj.CaseId + "|" + obj.QueueRefNo + "|" + obj.Pfid + "|" + obj.Identifier + "|" + obj.FileName + "|" + 'D';

                    //   lModel.oData.CaseId + "|" + lModel.oData.QueueRefNo + "|" + lModel.oData.Pfid + "|" + attIdentifier + "|" + flnm + "|" + 'N';
                    var e = {
                        "x-csrf-token": oServiceModel.getSecurityToken(),
                        slug: this.slug
                    }
                    jQuery.ajax({
                        type: "POST",
                        url: oServiceModel.sServiceUrl + "/AttachmentSet",
                        headers: e,
                        cache: false,
                        contentType: false,
                        processData: false,
                        data: obj,
                        async: true,

                        success: function (oData, response) {


                        },
                        error: function (error, response) {

                        }
                    })
                }


            },

            //on press attach file
            fnAttachmentDia: function (oEvent) {

                var docType = "";
                var oId = oEvent.getSource().getId();
                // var sPath = oEvent.getSource().getParent().getBindingContext().sPath;
                // var sPath = oEvent.getSource().getParent().getBindingContextPath();
                var Id = oId.split("--");
                // var Id1 = Id[1];
                var Id1 = Id[2];
                // var selRowId = this.getView().byId("Tblinfo2").getModel().getProperty(index).RowNo
                var identi;

                if (Id1 === "bAtt1") {

                    that.getView().byId("docType").setText("zAtt1");
                    // identi = "zAtt1" + "R"// + coun1 +"A"
                    identi = "Att1"
                }
                else if (Id1 === "bAtt2") {

                    that.getView().byId("docType").setText("zAtt2");
                    // identi = "zAtt2" + "R" //+ coun2 +"A"
                    identi = "Att2"
                }

                else if (Id1 === "bAtt3") {

                    that.getView().byId("docType").setText("zAtt3");
                    // identi = "zAtt3" + "R" //+ coun3 +"A"
                    identi = "Att3"
                } else if (Id1 === "bAtt4") {

                    that.getView().byId("docType").setText("zAtt4");
                    // identi = "zAtt4" + "R" //+ coun4 +"A"
                    identi = "Att4"
                }

                var binding = this.getView().byId("fAttColHdr").getBinding("items");
                var filtersRC = [];
                var rcFilter = "";

                rcFilter = new sap.ui.model.Filter("Identifier", sap.ui.model.FilterOperator.Contains, identi);
                filtersRC.push(rcFilter);

                if (binding != undefined) {
                    binding.filter(filtersRC);
                }

                // SOC checked if one attachment is there.if yes uploadcollection + button disabled
                var attModel = that.getView().byId("fAttColHdr").getModel("AttModel").getData()
                var arrLen = attModel.items.filter(function (item) {
                    return item.Identifier.substring(0, 7) == identi;
                });
                // if(arrLen.length >= 1){
                //     that.getView().byId("fAttColHdr").setUploadEnabled(false);
                // }else{
                //     that.getView().byId("fAttColHdr").setUploadEnabled(true);
                // }
                //EOC checked if one attachment is there.if yes uploadcollection + button disabled

                that.getView().byId("dAtt").setContentWidth("50%");
                var tab = that.getView().byId("oFrmVersion");

                that.getView().byId("dAtt").addContent(tab);
                that.getView().byId("dAtt").open();


            },

            fChangeUpload: function (oEvent) {

                var Source = oEvent.getSource();
                var bId = oEvent.getSource().getId();


                var Id = bId.split("--");
                Id = Id[2];
                var dtp = this.getView().byId("docType").getText();
                attIdentifier;
                // if (dtp == "zAtt1") {
                //     coun1 = Number(coun1) + +1;
                //     attIdentifier = dtp + "R" + coun1;
                // } else if (dtp == "zAtt2") {
                //     coun2 = Number(coun2) + +1;
                //     attIdentifier = dtp + "R" + coun2;
                // }
                // else if (dtp == "zAtt3") {
                //     coun3 = Number(coun3) + +1;
                //     attIdentifier = dtp + "R" + coun3;
                // }
                // else if (dtp == "zAtt4") {
                //     coun4 = Number(coun4) + +1;
                //     attIdentifier = dtp + "R" + coun4;
                // }


                //-----------------UAT3 28/11------------
                if (dtp == "zAtt1") {
                    coun1 = Number(coun1) + +1;
                    attIdentifier = "Att1";
                } else if (dtp == "zAtt2") {
                    coun2 = Number(coun2) + +1;
                    attIdentifier = "Att2";
                }
                else if (dtp == "zAtt3") {
                    coun3 = Number(coun3) + +1;
                    attIdentifier = "Att3";
                }
                else if (dtp == "zAtt4") {
                    coun4 = Number(coun4) + +1;
                    attIdentifier = "Att4";
                }

                var flnm = oEvent.getParameter("files")[0].name;
                var fTyp = oEvent.getParameter("files")[0].type;
                //files with same name - not allowed
                var UI_items = oEvent.getSource().getItems();
                for (var a = 0; a < UI_items.length; a++) {
                    if (flnm == UI_items[a].getFileName()) {
                        var msg = "Files cannot be uploaded with same name. Please rename the file and try uploading again";
                        sap.m.MessageBox.success(msg, {
                            title: "Information"
                        });
                        //oEvent.getSource().removeItem(a);
                        return;
                    }
                }

                var DocType = that.getView().byId("docType").getText();
                var lModel = that.getView().getModel("EIFData");
                var oDateTimeInstance = sap.ui.core.format.DateFormat.getDateTimeInstance({
                    pattern: "yyyyMMddHHmmss"
                });
                var date = oDateTimeInstance.format(new Date());
                if (lModel.oData.QueueRefNo === "") {
                    var QueueRefNo = "QUEREF" + oDateTimeInstance.format(new Date()) + lModel.oData.Pfid;
                    lModel.oData.QueueRefNo = QueueRefNo;
                }

                var attModel = new sap.ui.model.odata.ODataModel("/sap/opu/odata/SAP/ZDM_GW_EIF_FORM_SRV/", true);
                var uCont = that.getView().byId("fAttColHdr");

                sap.ui.core.BusyIndicator.show(0);
                var oModel = that.getView().getModel("EIF");
                oModel.refreshSecurityToken(succss => {
                    // alert("hi mi ale")  // success handler, you should be able to get the new token
                }, err => {
                    // error handler
                }, false)

                //AttachmentSet/(Pernr='" + lModel.oData.Pernr + "',Flag='N',Identifier='" + attIdentifier + "',Doctyp='" + DocType + "')/
                //(Pernr='" + lModel.oData.Pernr + "',Flag='N',Identifier='" + attIdentifier + "',Doctyp='" + DocType + "')
                var param = "/sap/opu/odata/SAP/ZDM_GW_EIF_FORM_SRV/AttachmentSet/";
                uCont.setUploadUrl(param);
                var oCustomerHeaderAccept = new sap.m.UploadCollectionParameter({ name: "Accept", value: "application/json" });
                var oCustomerHeaderRequest = new sap.m.UploadCollectionParameter({ name: "x-csrf-token", value: oModel.getSecurityToken() });

                var QueueRefNo = lModel.oData.QueueRefNo;
                var date = oDateTimeInstance.format(new Date());
                if (QueueRefNo === "" || QueueRefNo === undefined) {
                    QueueRefNo = "QUEREF" + oDateTimeInstance.format(new Date()) + Pfid;
                    // jModel.oData.QueueRefNo = QueueRefNo;
                    lModel.oData.QueueRefNo = QueueRefNo;
                }


                //UAT changes, UPRN removed form slug
                var comFile = lModel.oData.CaseId + "|" + lModel.oData.QueueRefNo + "|" + lModel.oData.Pfid + "|" + attIdentifier + "|" + flnm + "|" + 'N';
                var oCustomerHeaderSlug = new sap.m.UploadCollectionParameter({ name: "slug", value: comFile });
                that.getView().byId("fNameU").setText(flnm);
                that.getView().byId("fTypeU").setText(fTyp);
                //    that.getView().byId("zsize").setText(size1);
                Source.addHeaderParameter(oCustomerHeaderAccept);
                Source.addHeaderParameter(oCustomerHeaderRequest);
                Source.addHeaderParameter(oCustomerHeaderSlug);
            },

            getStream: function () {

                that.getView().getModel("EIF").read("/AttachmentSet", {
                })
            },
            fCompUpload: function (oEvent) {

                sap.ui.core.BusyIndicator.hide();
                var oBody = JSON.parse(oEvent.mParameters.files[0].responseRaw);
                if (oBody.d == undefined) {
                    sap.ui.core.BusyIndicator.hide();
                    jQuery.sap.require("sap.m.MessageBox");
                    var msg = oBody.error.innererror.errordetails[0].message;
                    sap.m.MessageBox.show(msg, {
                        icon: sap.m.MessageBox.Icon.ERROR,
                    }); return;
                }


                var Url = oBody.d.Uri;
                var bId = oEvent.getSource().getId();
                var Id = bId.split("--");
                Id = Id[0];

                var DocType = that.getView().byId("docType").getText();
                var oDt = new Date();
                var oFileNm = that.getView().byId("fNameU").getText();
                var oFileTyp = that.getView().byId("fTypeU").getText();
                var lModel = that.getView().getModel("EIFData");
                var attMod = that.getView().byId("fAttColHdr").getModel("AttModel").getData();
                var rec = {
                    "Identifier": '' + attIdentifier + '',
                    "fileName": '' + oFileNm + '',
                    "mimeType": '' + oFileTyp + '',
                    "docType": '' + DocType + '',
                    "Zsize": '',
                    "Uri": '' + Url + ''
                };
                attMod.items.unshift(rec);
                that.getView().byId("fAttColHdr").getModel("AttModel").setData(attMod);
                that.getView().byId("fAttColHdr").getModel("AttModel").refresh();
                that.getView().byId("fAttColHdr").getModel("AttModel").updateBindings();
                var attModel = that.getView().byId("fAttColHdr").getModel("AttModel").getData()


                var arrLen = attModel.items.filter(function (item) {
                    return item.docType == DocType;
                });
                // if(arrLen.length >= 1){
                //     that.getView().byId("fAttColHdr").setUploadEnabled(false);
                // }
                sap.ui.core.BusyIndicator.hide();
            },
            fTypMissmatch: function () {
                var fileFin = "Allowed file type are JPEG and PDF"
                sap.m.MessageBox.show(fileFin, {
                    icon: sap.m.MessageBox.Icon.INFORMATION,
                    title: "Information"
                });
                return 0;
            },

            fSizeExceed: function () {

                var fileFin = "Maximum file size is 1MB for upload"
                sap.m.MessageBox.show(fileFin, {
                    icon: sap.m.MessageBox.Icon.INFORMATION,
                    title: "Information"
                });
                return 0;

            },
            aDele: function (oEvent) {

                var bId = oEvent.getSource().getId();
                var Id = bId.split("--");
                Id = Id[1];
                var sFileNm = oEvent.mParameters.item.mProperties.fileName;
                var iDocId = oEvent.mParameters.item.mProperties.documentId;
                //var BtnId =  "oButAtt";

                var oFileData = that.getView().byId("fAttColHdr").getModel("AttModel").getData();
                var oItems = oFileData.items;
                var uCont = that.getView().byId("fAttColHdr");
                var aModel = that.getView().getModel("EIFData");
                var oModSch = '/Attachment/results';
                var oModel = aModel.getProperty(oModSch);
                var mFile = '';
                var mDocId = '';

                var ctr = 0;
                var oModel = that.getView().getModel("EIF");
                oModel.refreshSecurityToken(succss => {
                    // alert("hi mi ale")  // success handler, you should be able to get the new token
                }, err => {
                    // error handler
                }, false)
                var DocType = that.getView().byId("docType").getText();
                var aCtr = aModel.oData.AttachmentSet.results.length;
                for (ctr = 0; ctr < aCtr; ctr++) {
                    mDocId = '' + aModel.oData.AttachmentSet.results[ctr].Identifier + '';
                    if (mDocId == iDocId) {

                        var param = "/AttachmentSet(Pernr='" + aModel.oData.Pfid + "',Flag='D',Identifier='" + iDocId + "',DocType='" + DocType + "',QueueRefNo='" + aModel.oData.QueueRefNo + "')/$value";
                        uCont.setUploadUrl(param);
                        var attModelURL = "/sap/opu/odata/SAP/ZDM_GW_EIF_FORM_SRV/";
                        var attModel = new sap.ui.model.odata.ODataModel(attModelURL, true);
                        attModel.setHeaders({ "Accept": "application/json" });
                        attModel.setHeaders({ name: "x-csrf-token", value: oModel.getSecurityToken() });
                        attModel.remove(param, null, attMSucc, attMErr);
                        aModel.oData.AttachmentSet.results.splice(ctr, 1);
                        break;
                    }
                }

                function attMSucc(oEvent) {

                };
                function attMErr(oEvent) {
                    console.log(oEvent);
                };

                var bSetData = false;
                var index = 0;
                var tItems = oItems.length;
                for (index = 0; index < tItems; index++) {
                    if (oItems[index].Identifier == iDocId) {
                        oItems.splice(index, 1);
                        bSetData = true;
                        break;
                    };
                };
                if (bSetData === true) {
                    that.getView().byId("fAttColHdr").getModel("AttModel").setData(oFileData);
                };

                var DocType = that.getView().byId("docType").getText();
                var attModel = that.getView().byId("fAttColHdr").getModel("AttModel").getData();
                var arrLen = attModel.items.filter(function (item) {
                    return item.docType == DocType;
                });
                that.getView().byId("fAttColHdr").setUploadEnabled(true);
            },

            onCloseAttach: function (oEvent) {
                that.getView().byId("dAtt").close();
            },
            onPressPrevious: function (oEvent) {
                var obj = oEvent.getSource().oPropagatedProperties.oModels.EIFData.oData;
                var CaseId = obj.CaseId;
                // that.getView().getModel("oGlobalModel").setProperty("/CaseId", CaseId);
                // that.getOwnerComponent().getRouter().navTo("RifView");
                that.getView().getModel("oGlobalModel").setProperty("/CaseId", CaseId);
                if (obj.CaseId !== "") {
                    var index = obj.CaseId.indexOf("/");
                    var caseidVal = obj.CaseId.slice(0, index) + "-" + obj.CaseId.slice(index + 1);
                }
                else {
                    var caseidVal = "";
                }
                that.getOwnerComponent().getRouter().navTo("RifView", {
                    CaseId: caseidVal
                });
            },
            onPressNext: function (oEvent) {
                var obj = oEvent.getSource().oPropagatedProperties.oModels.EIFData.oData;
                // var CaseStatus = oEvent.getSource().oPropagatedProperties.oModels.oGlobalModel.oData.CaseStatus;
                this.getView().getModel("oGlobalModel").setProperty("/CaseId", obj.CaseId);
                var CaseId = obj.CaseId;
                if (!CaseId) {
                    CaseId = "";
                } else {
                    var index = CaseId.indexOf("/");
                    CaseId = CaseId.slice(0, index) + "-" + CaseId.slice(index + 1)
                }
                this.getView().getModel("oGlobalModel").setProperty("/Uprn", obj.Uprn);
                //fomratting uprn 
                if (!obj.Uprn) {
                    var Uprn = "";
                } else {
                    var Uprn = obj.Uprn.split("/")[0] + "-" + obj.Uprn.split("/")[1] + "-" + obj.Uprn.split("/")[2] + "-" + obj.Uprn.split("/")[3] + "-" + obj.Uprn.split("/")[4] + "-" + obj.Uprn.split("/")[5] + "-" + obj.Uprn.split("/")[6];
                }
                this.getView().getModel("oGlobalModel").setProperty("/Pfid", obj.Pfid);
                this.getView().getModel("oGlobalModel").setProperty("/CaseStatus", obj.CaseStatus);

                this.getOwnerComponent().getRouter().navTo("fsaView", {
                    CaseId: CaseId,
                    Uprn: Uprn,
                    Pfid: obj.Pfid,
                    CaseStatus: obj.CaseStatus
                });
            }

        });
    });
