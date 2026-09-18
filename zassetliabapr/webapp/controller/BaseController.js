var ent, applevel, status1;
sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/core/UIComponent",
    "sap/ui/core/format/DateFormat"
], function (Controller, UIComponent, DateFormat) {

    "use strict";

    return Controller.extend("zassetliabapr.controller.BaseController", {

        // some basic functio8nalities

        // just this.getRouter() ...
        getRouter: function () {
            // ... instead of
            return UIComponent.getRouterFor(this);
        },

        // just this.getModel() ...
        getModel: function (sName) {
            // ... instead of
            return this.getView().getModel(sName);
        },

        // just this.setModel() ...
        setModel: function (oModel, sName) {
            // ... instead of
            return this.getView().setModel(oModel, sName);
        },

        // just this.getResoureBundle() ... 
        getResourceBundle: function () {
            // ... instead of
            return this.getOwnerComponent().getModel("i18n").getResourceBundle();
        },

        // calculate something
        randomCalculations: function (fValue1, fValue2) {
            // do some calculations

        },

        oDataFetch: function (Reqid) {
            var that = this;
            var sFlag;
            var RequestId = ''
            sap.ui.core.BusyIndicator.show(0);
            that.getView().getModel().read("/RequestDetailsSet(Pernr='',Reqid='" + Reqid + "')", {
                urlParameters: {
                    "$expand": "LandBuilding,Insurance,Jewellery,Vehicle,Shares,Deposit,Article,CreditCard,LoanLiability,FamilyLiability,Spouse,OtherSources,Summary,Attachment"
                },
                success: function (oData, response) {

                    sap.ui.core.BusyIndicator.hide();
                    var pgTaxDecl = new sap.ui.model.json.JSONModel(oData);
                    pgTaxDecl.setDefaultBindingMode("TwoWay");
                    that.getView().setModel(pgTaxDecl, "MainAppModel");
                    //  sap.ui.getOwnerComponent().getModel("oGlobalModel").setData(oData);
                    that.getOwnerComponent().getModel("oGlobalModel").setData(oData);
                    //this.getView().getModel("oGlobalModel").setProperty("/CurrentApprovalLevel", oData.CurrentApprovalLevel);
                    that.fnBtnVisiblity();
                }.bind(this),
                error: function (oError, response) {
                    sap.ui.core.BusyIndicator.hide(0);
                    if (JSON.parse(oError.responseText).error.innererror.errordetails.length > 0) {
                        sMsg = JSON.parse(oError.responseText).error.innererror.errordetails[0].message;
                    } else {
                        var sMsg = $(oError.responseText).find('message').first().text();
                    }
                    sap.m.MessageBox.error(sMsg);
                }.bind(this)
            });
        },
        dateForSap: function (inDate) {
            // var tdDt = new Date(inDate);
            // var h = tdDt.getUTCHours();
            // var min = tdDt.getUTCMinutes() + 1;
            // var sec = tdDt.getUTCSeconds() + 1;

            // var uDtYyyy = '';
            // var year = '';
            // var mth = '';
            // var day = '';
            // var month = '';
            // var fDay = '';
            // year = tdDt.getFullYear();
            // mth = tdDt.getMonth();
            // day = tdDt.getDate();

            // if (mth < 10) {
            //     month = (+(mth) + 1);
            //     if (month < 10) {
            //         month = "0" + month;
            //     }
            // } else
            //     month = "" + (+(mth) + 1);
            // if (day < 10)
            //     fDay = '0' + day;
            // else
            //     fDay = "" + day;
            // uDtYyyy = year + "-" + month + "-" + fDay;

            // var outDate = uDtYyyy + "T" + h + ":" + min + ":" + sec;
            // return outDate;
            // var oFormatDate1 = DateFormat.getDateTimeInstance({
            //     pattern: "yyyy-MM-dd",
            // }),
            // outDate = uDtYyyy + "T05:30:00",
            // reqDate = oFormatDate1.parse(outDate);
            // return reqDate;
            var tdDate = new Date(inDate),
                sMonth = Number(tdDate.getMonth()) + 1,
                sformatedDate = tdDate.getFullYear() + "-" + sMonth.toString() + "-" + tdDate.getDate() + "T05:30:00",
                oFormatDate1 = DateFormat.getDateTimeInstance({
                    pattern: "yyyy-MM-dd",
                }),
                reqDate = oFormatDate1.parse(sformatedDate);
            return reqDate;
        },

        fnSubmit: function (entity, oModel) {
            // var SubModel = that.getView().getModel("TaxHeader");
            var jModel = new sap.ui.model.json.JSONModel();
            var sData = oModel.getJSON();
            jModel.setJSON(sData);
            jModel.oData.ChildEntity = entity;
            if (entity == "Summary") {
                ent = "1";
                applevel = jModel.oData.CurrentApprovalLevel;
            }
            var thatb = this;
            sap.ui.core.BusyIndicator.show();
            for (var i = 0; i < jModel.oData.LandBuilding.results.length; i++) {
                jModel.oData.LandBuilding.results[i].Begda = this.dateForSap(jModel.oData.LandBuilding.results[i].Begda);
                jModel.oData.LandBuilding.results[i].Endda = this.dateForSap(jModel.oData.LandBuilding.results[i].Endda);
                jModel.oData.LandBuilding.results[i].PurchaseDate = this.dateForSap(jModel.oData.LandBuilding.results[i].PurchaseDate);
            }
            for (var i = 0; i < jModel.oData.Article.results.length; i++) {
                jModel.oData.Article.results[i].Begda = this.dateForSap(jModel.oData.Article.results[i].Begda);
                jModel.oData.Article.results[i].Endda = this.dateForSap(jModel.oData.Article.results[i].Endda);
                jModel.oData.Article.results[i].DateOfPurchase = this.dateForSap(jModel.oData.Article.results[i].DateOfPurchase);
            }
            for (var i = 0; i < jModel.oData.CreditCard.results.length; i++) {
                jModel.oData.CreditCard.results[i].Begda = this.dateForSap(jModel.oData.CreditCard.results[i].Begda);
                jModel.oData.CreditCard.results[i].Endda = this.dateForSap(jModel.oData.CreditCard.results[i].Endda);
                jModel.oData.CreditCard.results[i].ExpiryDate = this.dateForSap(jModel.oData.CreditCard.results[i].ExpiryDate);
            }
            for (var i = 0; i < jModel.oData.Deposit.results.length; i++) {
                jModel.oData.Deposit.results[i].Begda = this.dateForSap(jModel.oData.Deposit.results[i].Begda);
                jModel.oData.Deposit.results[i].Endda = this.dateForSap(jModel.oData.Deposit.results[i].Endda);
                jModel.oData.Deposit.results[i].OpeningDate = this.dateForSap(jModel.oData.Deposit.results[i].OpeningDate);
            }
            for (var i = 0; i < jModel.oData.FamilyLiability.results.length; i++) {
                jModel.oData.FamilyLiability.results[i].Begda = this.dateForSap(jModel.oData.FamilyLiability.results[i].Begda);
                jModel.oData.FamilyLiability.results[i].Endda = this.dateForSap(jModel.oData.FamilyLiability.results[i].Endda);
            }
            for (var i = 0; i < jModel.oData.Insurance.results.length; i++) {
                jModel.oData.Insurance.results[i].Begda = this.dateForSap(jModel.oData.Insurance.results[i].Begda);
                jModel.oData.Insurance.results[i].Endda = this.dateForSap(jModel.oData.Insurance.results[i].Endda);
                jModel.oData.Insurance.results[i].InsurenceDate = this.dateForSap(jModel.oData.Insurance.results[i].InsurenceDate);
            }
            for (var i = 0; i < jModel.oData.Jewellery.results.length; i++) {
                jModel.oData.Jewellery.results[i].Begda = this.dateForSap(jModel.oData.Jewellery.results[i].Begda);
                jModel.oData.Jewellery.results[i].Endda = this.dateForSap(jModel.oData.Jewellery.results[i].Endda);
                jModel.oData.Jewellery.results[i].DateOfPurchase = this.dateForSap(jModel.oData.Jewellery.results[i].DateOfPurchase);
            }
            for (var i = 0; i < jModel.oData.LoanLiability.results.length; i++) {
                jModel.oData.LoanLiability.results[i].Begda = this.dateForSap(jModel.oData.LoanLiability.results[i].Begda);
                jModel.oData.LoanLiability.results[i].Endda = this.dateForSap(jModel.oData.LoanLiability.results[i].Endda);
            }
            for (var i = 0; i < jModel.oData.Vehicle.results.length; i++) {
                jModel.oData.Vehicle.results[i].Begda = this.dateForSap(jModel.oData.Vehicle.results[i].Begda);
                jModel.oData.Vehicle.results[i].Endda = this.dateForSap(jModel.oData.Vehicle.results[i].Endda);
                // jModel.oData.Vehicle.results[i].MfgYear = this.dateForSap(jModel.oData.Vehicle.results[i].MfgYear);
            }
            for (var i = 0; i < jModel.oData.Summary.results.length; i++) {
                jModel.oData.Summary.results[i].Begda = this.dateForSap(jModel.oData.Summary.results[i].Begda);
                jModel.oData.Summary.results[i].Endda = this.dateForSap(jModel.oData.Summary.results[i].Endda);
            }
            for (var i = 0; i < jModel.oData.Shares.results.length; i++) {
                jModel.oData.Shares.results[i].Begda = this.dateForSap(jModel.oData.Shares.results[i].Begda);
                jModel.oData.Shares.results[i].Endda = this.dateForSap(jModel.oData.Shares.results[i].Endda);
                jModel.oData.Shares.results[i].PurchaseDate = this.dateForSap(jModel.oData.Shares.results[i].PurchaseDate);
            }
            for (var i = 0; i < jModel.oData.Spouse.results.length; i++) {
                jModel.oData.Spouse.results[i].Begda = this.dateForSap(jModel.oData.Spouse.results[i].Begda);
                jModel.oData.Spouse.results[i].Endda = this.dateForSap(jModel.oData.Spouse.results[i].Endda);
            }
            for (var i = 0; i < jModel.oData.OtherSources.results.length; i++) {
                jModel.oData.OtherSources.results[i].Begda = this.dateForSap(jModel.oData.OtherSources.results[i].Begda);
                jModel.oData.OtherSources.results[i].Endda = this.dateForSap(jModel.oData.OtherSources.results[i].Endda);
            }
            jModel.oData.Begda = this.dateForSap(jModel.oData.Begda);
            jModel.oData.Endda = this.dateForSap(jModel.oData.Endda);
            jModel.oData.PresentPostingSince = this.dateForSap(jModel.oData.PresentPostingSince);
            jModel.oData.JoiningPromotionDate = this.dateForSap(jModel.oData.JoiningPromotionDate);
            jModel.oData.year = this.dateForSap(jModel.oData.year);
            jModel.oData.RequestedOnDate = this.dateForSap(jModel.oData.RequestedOnDate);
            status1 = jModel.oData.Status;

            if (jModel.oData.Status == "A") {
                jModel.oData.CommentsArticle = "";
                jModel.oData.CommentsCreditcard = "";
                jModel.oData.CommentsDeposit = "";
                jModel.oData.CommentsFamilyliability = "";
                jModel.oData.CommentsInsurance = "";
                jModel.oData.CommentsJewellery = "";
                jModel.oData.CommentsLandBuilding = "";
                jModel.oData.CommentsLoanliability = "";
                jModel.oData.CommentsOthersources = "";
                jModel.oData.CommentsShares = "";
                jModel.oData.CommentsSpouse = "";
                jModel.oData.CommentsVehicle = "";
                jModel.oData.ApproverComments = "";
            }
            if (entity == "LandBuilding") {
                jModel.oData.CommentsArticle = "";
                jModel.oData.CommentsCreditcard = "";
                jModel.oData.CommentsDeposit = "";
                jModel.oData.CommentsFamilyliability = "";
                jModel.oData.CommentsInsurance = "";
                jModel.oData.CommentsJewellery = "";
                jModel.oData.CommentsLoanliability = "";
                jModel.oData.CommentsOthersources = "";
                jModel.oData.CommentsShares = "";
                jModel.oData.CommentsSpouse = "";
                jModel.oData.CommentsVehicle = "";
                jModel.oData.ApproverComments = "";
            }
            // if (jModel.oData.CommentsArticle.length > 0 && jModel.oData.Status == "R") {
            if (entity == "Article") {
                jModel.oData.CommentsCreditcard = "";
                jModel.oData.CommentsDeposit = "";
                jModel.oData.CommentsFamilyliability = "";
                jModel.oData.CommentsInsurance = "";
                jModel.oData.CommentsJewellery = "";
                jModel.oData.CommentsLandBuilding = "";
                jModel.oData.CommentsLoanliability = "";
                jModel.oData.CommentsOthersources = "";
                jModel.oData.CommentsShares = "";
                jModel.oData.CommentsSpouse = "";
                jModel.oData.CommentsVehicle = "";
                jModel.oData.ApproverComments = "";
            }
            // if (jModel.oData.CommentsCreditcard.length > 0 && jModel.oData.Status == "R") {
            if (entity == "CreditCard") {
                jModel.oData.CommentsArticle = "";
                jModel.oData.CommentsDeposit = "";
                jModel.oData.CommentsFamilyliability = "";
                jModel.oData.CommentsInsurance = "";
                jModel.oData.CommentsJewellery = "";
                jModel.oData.CommentsLoanliability = "";
                jModel.oData.CommentsOthersources = "";
                jModel.oData.CommentsShares = "";
                jModel.oData.CommentsSpouse = "";
                jModel.oData.CommentsVehicle = "";
                jModel.oData.ApproverComments = "";
            }
            // if (jModel.oData.CommentsDeposit.length > 0 && jModel.oData.Status == "R") {
            if (entity == "Deposit") {
                jModel.oData.CommentsArticle = "";
                jModel.oData.CommentsCreditcard = "";
                jModel.oData.CommentsFamilyliability = "";
                jModel.oData.CommentsInsurance = "";
                jModel.oData.CommentsJewellery = "";
                jModel.oData.CommentsLandBuilding = "";
                jModel.oData.CommentsLoanliability = "";
                jModel.oData.CommentsOthersources = "";
                jModel.oData.CommentsShares = "";
                jModel.oData.CommentsSpouse = "";
                jModel.oData.CommentsVehicle = "";
                jModel.oData.ApproverComments = "";
            }
            // if (jModel.oData.CommentsFamilyliability.length > 0 && jModel.oData.Status == "R") {
            if (entity == "FamilyLiability") {
                jModel.oData.CommentsArticle = "";
                jModel.oData.CommentsCreditcard = "";
                jModel.oData.CommentsDeposit = "";
                jModel.oData.CommentsInsurance = "";
                jModel.oData.CommentsJewellery = "";
                jModel.oData.CommentsLandBuilding = "";
                jModel.oData.CommentsLoanliability = "";
                jModel.oData.CommentsOthersources = "";
                jModel.oData.CommentsShares = "";
                jModel.oData.CommentsSpouse = "";
                jModel.oData.CommentsVehicle = "";
                jModel.oData.ApproverComments = "";
            }
            // if (jModel.oData.CommentsInsurance.length > 0 && jModel.oData.Status == "R") {
            if (entity == "Insurance") {
                jModel.oData.CommentsArticle = "";
                jModel.oData.CommentsCreditcard = "";
                jModel.oData.CommentsDeposit = "";
                jModel.oData.CommentsFamilyliability = "";
                jModel.oData.CommentsJewellery = "";
                jModel.oData.CommentsLandBuilding = "";
                jModel.oData.CommentsLoanliability = "";
                jModel.oData.CommentsOthersources = "";
                jModel.oData.CommentsShares = "";
                jModel.oData.CommentsSpouse = "";
                jModel.oData.CommentsVehicle = "";
                jModel.oData.ApproverComments = "";
            }
            // if (jModel.oData.CommentsJewellery.length > 0 && jModel.oData.Status == "R") {
            if (entity == "Jewellery") {
                jModel.oData.CommentsArticle = "";
                jModel.oData.CommentsCreditcard = "";
                jModel.oData.CommentsDeposit = "";
                jModel.oData.CommentsFamilyliability = "";
                jModel.oData.CommentsInsurance = "";
                jModel.oData.CommentsLandBuilding = "";
                jModel.oData.CommentsLoanliability = "";
                jModel.oData.CommentsOthersources = "";
                jModel.oData.CommentsShares = "";
                jModel.oData.CommentsSpouse = "";
                jModel.oData.CommentsVehicle = "";
                jModel.oData.ApproverComments = "";
            }
            // if (jModel.oData.CommentsLoanliability.length > 0 && jModel.oData.Status == "R") {
            if (entity == "CommentsLoanliability") {
                jModel.oData.CommentsArticle = "";
                jModel.oData.CommentsCreditcard = "";
                jModel.oData.CommentsDeposit = "";
                jModel.oData.CommentsFamilyliability = "";
                jModel.oData.CommentsInsurance = "";
                jModel.oData.CommentsJewellery = "";
                jModel.oData.CommentsLandBuilding = "";
                jModel.oData.CommentsOthersources = "";
                jModel.oData.CommentsShares = "";
                jModel.oData.CommentsSpouse = "";
                jModel.oData.CommentsVehicle = "";
                jModel.oData.ApproverComments = "";
            }
            // if (jModel.oData.CommentsOthersources.length > 0 && jModel.oData.Status == "R") {
            if (entity == "OtherSources") {
                jModel.oData.CommentsArticle = "";
                jModel.oData.CommentsCreditcard = "";
                jModel.oData.CommentsDeposit = "";
                jModel.oData.CommentsFamilyliability = "";
                jModel.oData.CommentsInsurance = "";
                jModel.oData.CommentsJewellery = "";
                jModel.oData.CommentsLandBuilding = "";
                jModel.oData.CommentsLoanliability = "";
                jModel.oData.CommentsShares = "";
                jModel.oData.CommentsSpouse = "";
                jModel.oData.CommentsVehicle = "";
                jModel.oData.ApproverComments = "";
            }
            // if (jModel.oData.CommentsShares.length > 0 && jModel.oData.Status == "R") {
            if (entity == "Shares") {
                jModel.oData.CommentsArticle = "";
                jModel.oData.CommentsCreditcard = "";
                jModel.oData.CommentsDeposit = "";
                jModel.oData.CommentsFamilyliability = "";
                jModel.oData.CommentsInsurance = "";
                jModel.oData.CommentsJewellery = "";
                jModel.oData.CommentsLandBuilding = "";
                jModel.oData.CommentsLoanliability = "";
                jModel.oData.CommentsOthersources = "";
                jModel.oData.CommentsSpouse = "";
                jModel.oData.CommentsVehicle = "";
                jModel.oData.ApproverComments = "";
            }
            // if (jModel.oData.CommentsSpouse.length > 0 && jModel.oData.Status == "R") {
            if (entity == "Spouse") {
                jModel.oData.CommentsArticle = "";
                jModel.oData.CommentsCreditcard = "";
                jModel.oData.CommentsDeposit = "";
                jModel.oData.CommentsFamilyliability = "";
                jModel.oData.CommentsInsurance = "";
                jModel.oData.CommentsJewellery = "";
                jModel.oData.CommentsLandBuilding = "";
                jModel.oData.CommentsLoanliability = "";
                jModel.oData.CommentsOthersources = "";
                jModel.oData.CommentsShares = "";
                jModel.oData.CommentsVehicle = "";
                jModel.oData.ApproverComments = "";
            }
            // if (jModel.oData.CommentsVehicle.length > 0 && jModel.oData.Status == "R") {
            if (entity == "Vehical") {
                jModel.oData.CommentsArticle = "";
                jModel.oData.CommentsCreditcard = "";
                jModel.oData.CommentsDeposit = "";
                jModel.oData.CommentsFamilyliability = "";
                jModel.oData.CommentsInsurance = "";
                jModel.oData.CommentsJewellery = "";
                jModel.oData.CommentsLandBuilding = "";
                jModel.oData.CommentsLoanliability = "";
                jModel.oData.CommentsOthersources = "";
                jModel.oData.CommentsShares = "";
                jModel.oData.CommentsSpouse = "";
                jModel.oData.ApproverComments = "";
            }
            // if (jModel.oData.ApproverComments.length > 0 && jModel.oData.Status == "R") {
            // if (entity == "Summary") {
            //     jModel.oData.CommentsArticle = "";
            //     jModel.oData.CommentsCreditcard = "";
            //     jModel.oData.CommentsDeposit = "";
            //     jModel.oData.CommentsFamilyliability = "";
            //     jModel.oData.CommentsInsurance = "";
            //     jModel.oData.CommentsJewellery = "";
            //     jModel.oData.CommentsLandBuilding = "";
            //     jModel.oData.CommentsLoanliability = "";
            //     jModel.oData.CommentsOthersources = "";
            //     jModel.oData.CommentsShares = "";
            //     jModel.oData.CommentsSpouse = "";
            //     jModel.oData.CommentsVehicle = "";
            // }

            this.getView().getModel().create("/RequestDetailsSet", jModel.oData, {
                success: function (oData, response) {
                    sap.ui.core.BusyIndicator.hide(0);
                    var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;
                    var MainAppModel = thatb.getView().getModel("MainAppModel");
                    var msg;
                    if (applevel == 3 && status1 == 'A' && ent == "1") {
                        msg = "Your ALS is approved successfully";
                    } else if (applevel != 3 && status1 == 'A' && ent == "1") {
                        msg = "ALS statement is forwarded for approval";
                    } else if (status1 == 'R' && ent == "1") {
                        msg = "ALS Statement is rejected";
                    }
                    else if (ent != "1") {
                        msg = "Changes are updated successfully";
                    }
                    sap.m.MessageBox.success(msg
                        , {
                            styleClass: bCompact ? "sapUiSizeCompact" : "",
                            title: "Success",
                            actions: [sap.m.MessageBox.Action.OK],
                            onClose: function (oAction) {
                                if (oAction === "OK") {
                                    if (ent == "1") {
                                        thatb.onView1();

                                    } else {
                                        thatb.onPressNext();
                                    }
                                }
                            }
                        });
                }.bind(this),
                error: function (oError) {
                    sap.ui.core.BusyIndicator.hide(0);
                    if (JSON.parse(oError.responseText).error.innererror.errordetails.length > 0) {
                        sMsg = JSON.parse(oError.responseText).error.innererror.errordetails[0].message;
                    } else {
                        var sMsg = $(oError.responseText).find('message').first().text();
                    }
                    sap.m.MessageBox.error(sMsg);
                }
            });
        },

        onView1: function () {
            var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
            // var Reqid =this.getView().getModel("MainAppModel").oData.Reqid;
            oRouter.navTo("View1");
            //
        }
    });
});